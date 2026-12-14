// 2026-12-14 17:55
// 中国移动 App 开屏广告：改写 DN/init/startInit 响应
// 机制（2026-12-14 HAR 291 实测）：响应体为 AES-128-CBC 加密的 JSON（x-pen=14），
// rspBody.startImgurl / startImgInfo 即开屏图（1242x2208）与点击跳转、showSeconds=3；
// 响应头 r-token = md5(请求头 x-nonce + "+" + 响应体)，改体后必须重算。
// 只清开屏字段，其余 init 配置（缓存规则、开关等）原样保留；无开屏字段时不改体直接放行。

(() => {
  const CMCC_AES_KEY = "RYV0hCV1lV25KYVJ";
  const CMCC_AES_IV = "VjFSQ1ZtVkQxRTlQ";

  const utf8Encode = (text) => {
    const bytes = [];
    for (let i = 0; i < text.length; i++) {
      let code = text.charCodeAt(i);
      if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
        const low = text.charCodeAt(i + 1);
        if (low >= 0xdc00 && low <= 0xdfff) {
          code = 0x10000 + ((code - 0xd800) << 10) + (low - 0xdc00);
          i++;
        }
      }
      if (code < 0x80) bytes.push(code);
      else if (code < 0x800) bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
      else if (code < 0x10000)
        bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
      else
        bytes.push(
          0xf0 | (code >> 18),
          0x80 | ((code >> 12) & 0x3f),
          0x80 | ((code >> 6) & 0x3f),
          0x80 | (code & 0x3f)
        );
    }
    return bytes;
  };

  const utf8Decode = (bytes) => {
    let text = "";
    for (let i = 0; i < bytes.length; ) {
      const first = bytes[i++];
      let code;
      if (first < 0x80) code = first;
      else if ((first & 0xe0) === 0xc0) code = ((first & 0x1f) << 6) | (bytes[i++] & 0x3f);
      else if ((first & 0xf0) === 0xe0)
        code = ((first & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f);
      else
        code =
          ((first & 0x07) << 18) |
          ((bytes[i++] & 0x3f) << 12) |
          ((bytes[i++] & 0x3f) << 6) |
          (bytes[i++] & 0x3f);
      if (code <= 0xffff) text += String.fromCharCode(code);
      else {
        code -= 0x10000;
        text += String.fromCharCode(0xd800 | (code >> 10), 0xdc00 | (code & 0x3ff));
      }
    }
    return text;
  };

  const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  const B64_REV = {};
  for (let i = 0; i < 64; i++) B64_REV[B64[i]] = i;

  const base64Decode = (text) => {
    const clean = String(text).replace(/\s+/g, "");
    if (!clean || clean.length % 4 !== 0) throw new Error("base64");
    const bytes = [];
    for (let i = 0; i < clean.length; i += 4) {
      const c = [0, 1, 2, 3].map((j) => (clean[i + j] === "=" ? 0 : B64_REV[clean[i + j]]));
      if (c.some((v) => v === undefined)) throw new Error("base64");
      const value = (c[0] << 18) | (c[1] << 12) | (c[2] << 6) | c[3];
      bytes.push((value >> 16) & 0xff);
      if (clean[i + 2] !== "=") bytes.push((value >> 8) & 0xff);
      if (clean[i + 3] !== "=") bytes.push(value & 0xff);
    }
    return bytes;
  };

  const base64Encode = (bytes) => {
    let text = "";
    for (let i = 0; i < bytes.length; i += 3) {
      const a = bytes[i];
      const b = i + 1 < bytes.length ? bytes[i + 1] : 0;
      const c = i + 2 < bytes.length ? bytes[i + 2] : 0;
      const value = (a << 16) | (b << 8) | c;
      text += B64[(value >> 18) & 0x3f] + B64[(value >> 12) & 0x3f];
      text += i + 1 < bytes.length ? B64[(value >> 6) & 0x3f] : "=";
      text += i + 2 < bytes.length ? B64[value & 0x3f] : "=";
    }
    return text;
  };

  const md5 = (text) => {
    const bytes = utf8Encode(text);
    const bitLength = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    const low = bitLength >>> 0;
    const high = Math.floor(bitLength / 0x100000000) >>> 0;
    for (let i = 0; i < 4; i++) bytes.push((low >>> (8 * i)) & 0xff);
    for (let i = 0; i < 4; i++) bytes.push((high >>> (8 * i)) & 0xff);

    const shifts = [
      7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
      5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
      4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
      6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21,
    ];
    let a0 = 0x67452301;
    let b0 = 0xefcdab89;
    let c0 = 0x98badcfe;
    let d0 = 0x10325476;

    for (let offset = 0; offset < bytes.length; offset += 64) {
      const words = [];
      for (let i = 0; i < 16; i++) {
        const at = offset + i * 4;
        words[i] =
          (bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16) | (bytes[at + 3] << 24)) >>> 0;
      }
      let a = a0;
      let b = b0;
      let c = c0;
      let d = d0;
      for (let i = 0; i < 64; i++) {
        let f;
        let g;
        if (i < 16) {
          f = (b & c) | (~b & d);
          g = i;
        } else if (i < 32) {
          f = (d & b) | (~d & c);
          g = (5 * i + 1) % 16;
        } else if (i < 48) {
          f = b ^ c ^ d;
          g = (3 * i + 5) % 16;
        } else {
          f = c ^ (b | ~d);
          g = (7 * i) % 16;
        }
        const k = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
        const sum = (a + (f >>> 0) + k + words[g]) >>> 0;
        const rotated = ((sum << shifts[i]) | (sum >>> (32 - shifts[i]))) >>> 0;
        const oldD = d;
        d = c;
        c = b;
        b = (b + rotated) >>> 0;
        a = oldD;
      }
      a0 = (a0 + a) >>> 0;
      b0 = (b0 + b) >>> 0;
      c0 = (c0 + c) >>> 0;
      d0 = (d0 + d) >>> 0;
    }

    const hex = (value) => {
      let out = "";
      for (let i = 0; i < 4; i++) out += ("0" + ((value >>> (8 * i)) & 0xff).toString(16)).slice(-2);
      return out;
    };
    return hex(a0) + hex(b0) + hex(c0) + hex(d0);
  };

  const headerValue = (headers, wanted) => {
    if (!headers) return undefined;
    for (const name of Object.keys(headers)) {
      if (name.toLowerCase() === wanted) return headers[name];
    }
    return undefined;
  };

  try {
    if (
      typeof $response !== "object" ||
      Number($response.status) !== 200 ||
      typeof $response.body !== "string" ||
      !$response.body
    ) {
      $done({});
      return;
    }

    const cipherText = $response.body.replace(/\s+/g, "");
    const plainText = utf8Decode(
      $crypto.aes.decrypt(new Uint8Array(base64Decode(cipherText)), {
        mode: "cbc",
        key: new Uint8Array(utf8Encode(CMCC_AES_KEY)),
        iv: new Uint8Array(utf8Encode(CMCC_AES_IV)),
        padding: "pkcs7",
      })
    );
    const payload = JSON.parse(plainText);
    const rsp = payload && payload.rspBody;
    if (!rsp || typeof rsp !== "object") {
      $done({});
      return;
    }

    let changed = false;
    const clearFields = (obj, fields) => {
      if (!obj || typeof obj !== "object") return;
      for (const field of fields) {
        if (obj[field] !== undefined && obj[field] !== null && obj[field] !== "") {
          obj[field] = "";
          changed = true;
        }
      }
    };
    const setField = (obj, field, value) => {
      if (obj && typeof obj === "object" && obj[field] !== undefined && String(obj[field]) !== value) {
        obj[field] = value;
        changed = true;
      }
    };

    // 开屏图/视频与点击跳转（顶层与 startImgInfo 各一份，须一起清）
    clearFields(rsp, ["startImgurl", "actionUrl", "marketId", "videoUrl", "videoMarketId"]);
    // 第三方 SDK 开屏等待时间，清零免得无图时还干等 SDK 广告
    setField(rsp, "sdkAdWaitTime", "0");

    const info = rsp.startImgInfo;
    if (info && typeof info === "object") {
      clearFields(info, [
        "startImgurl",
        "actionUrl",
        "marketId",
        "videoUrl",
        "videoActionUrl",
        "videoMarketId",
        "jumpText",
        "videoJumpText",
        "markTittle",
      ]);
      setField(info, "showSeconds", "0");
      clearFields(info.elementMap, [
        "mobileImage",
        "ipadImage",
        "vLinkUrl",
        "activityJumpText",
        "activityName",
        "vSubject",
      ]);
    }

    if (!changed) {
      $done({});
      return;
    }

    const body = base64Encode(
      $crypto.aes.encrypt(new Uint8Array(utf8Encode(JSON.stringify(payload))), {
        mode: "cbc",
        key: new Uint8Array(utf8Encode(CMCC_AES_KEY)),
        iv: new Uint8Array(utf8Encode(CMCC_AES_IV)),
        padding: "pkcs7",
      }).ciphertext
    );

    const headers = {};
    for (const name of Object.keys($response.headers || {})) {
      const lower = name.toLowerCase();
      if (lower === "content-length" || lower === "content-encoding") continue;
      headers[name] = $response.headers[name];
    }
    const nonce = headerValue($request && $request.headers, "x-nonce");
    if (nonce !== undefined && nonce !== null && nonce !== "") {
      let tokenName = "r-token";
      for (const name of Object.keys(headers)) {
        if (name.toLowerCase() === "r-token") tokenName = name;
      }
      headers[tokenName] = md5(String(nonce) + "+" + body);
    }

    $done({ body, headers });
  } catch (e) {
    // 解密/解析失败（加密方案变更等）时原样放行，不影响 App 初始化
    $done({});
  }
})();
