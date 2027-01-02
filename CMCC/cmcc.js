// 更新日期：2027-01-02 19:26:00
(function () {
  "use strict";

  if (typeof $request !== "object" || !$request.url) {
    $done({});
    return;
  }

  var url = String($request.url);

  if (typeof $response !== "object") {
    if (/\/coc3\/coc3-recommend\/linxi\/bottomTextV2(?:\?|$)/i.test(url)) {
      $done({
        response: {
          status: 200,
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify({
            code: "200",
            msg: "操作成功",
            data: { bottomWords: [] },
            success: true
          })
        }
      });
      return;
    }

    if (/\/psiesearchsdkserver\/search\/(?:homePage\/(?:searchIndex|mobilePreferenceInfo|hotSearch)|appsvc\/getSatisfactionSurveyUrl)(?:\?|$)/i.test(url)) {
      $done({
        response: {
          status: 200,
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify({
            code: "000000",
            msg: "操作成功",
            info: null,
            data: null,
            extData: null
          })
        }
      });
      return;
    }

    $done({});
    return;
  }

  if (Number($response.status) !== 200 || !$response.body) {
    $done({});
    return;
  }

  var ARGUMENTS = (function () {
    if (typeof $argument === "object" && $argument !== null) return $argument;
    var parsed = {};
    if (typeof $argument === "string" && $argument) {
      var pairs = $argument.split("&");
      for (var i = 0; i < pairs.length; i += 1) {
        var idx = pairs[i].indexOf("=");
        if (idx > 0) {
          parsed[decodeURIComponent(pairs[i].slice(0, idx))] =
            decodeURIComponent(pairs[i].slice(idx + 1));
        }
      }
    }
    return parsed;
  })();

  var ARGUMENT_DEFAULTS = {
    HideTopAge: true,
    HideTopFamily: true,
    HideTopPhone: true,
    HideTopNearby: true,
    HideTopAI: true,
    HideMineRing: true
  };

  function enabled(name) {
    var value = Object.prototype.hasOwnProperty.call(ARGUMENTS, name)
      ? ARGUMENTS[name]
      : ARGUMENT_DEFAULTS[name];
    return value === true || value === "true" || value === 1 || value === "1";
  }

  var responseBody = $response.body;

  var isPayPopupRequest = /\/i\/v1\/pay\/popWindowQry\//i.test(url);
  var isCloudAdRequest = /\/AdInfoFilter\/getAdInfos(?:\?|$)/i.test(url);
  var isMallLayoutRequest = /^https:\/\/res\.coc\.10086\.cn\/res\/cdn\/coc1\/fixedPath\/production\.rightsmarket-h5-canvas\.online\.layout\.[^?]+\.json(?:\?|$)/i.test(url);

  function clearMallFloatFlags(obj) {
    var changed = false;
    if (!obj || typeof obj !== "object") return false;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i += 1) {
        if (clearMallFloatFlags(obj[i])) changed = true;
      }
      return changed;
    }
    if (
      Object.prototype.hasOwnProperty.call(obj, "floatImgShow") &&
      (obj.floatImgShow === "1" || obj.floatImgShow === 1 || obj.floatImgShow === true)
    ) {
      obj.floatImgShow = typeof obj.floatImgShow === "boolean"
        ? false
        : (typeof obj.floatImgShow === "number" ? 0 : "0");
      changed = true;
    }
    if (typeof obj.floatImg === "string" && obj.floatImg !== "") {
      obj.floatImg = "";
      changed = true;
    }
    if (typeof obj.floatImgUrl === "string" && obj.floatImgUrl !== "") {
      obj.floatImgUrl = "";
      changed = true;
    }
    if (Array.isArray(obj.goodsList)) {
      if (clearMallFloatFlags(obj.goodsList)) changed = true;
    }
    return changed;
  }

  function filterMallLayout(layout) {
    if (!layout || typeof layout !== "object" || !Array.isArray(layout.instanceList)) return false;

    var changed = false;

    function processItem(item) {
      if (!item || typeof item !== "object") return item;
      var inst = item.instance && typeof item.instance === "object" ? item.instance : null;
      var modId = String(item.moduleId || (inst && inst.moduleId) || "");
      var specStr = inst && typeof inst.specify === "string" ? inst.specify : "";
      var titleMatch = specStr ? specStr.match(/"title"\s*:\s*"([^"]*)"/) : null;
      var title = titleMatch ? titleMatch[1] : "";

      if (/PageViewTaks|PageViewTask/i.test(modId)) {
        changed = true;
        return null;
      }

      if (modId === "Rights-DigialLifeModelComp02" || /精选品牌|生态会员横排图/.test(title)) {
        changed = true;
        return null;
      }

      var isCoreComp =
        modId === "Rights-IBuySearchEntryComp" ||
        modId === "Rights-IntelUsValueComp" ||
        modId === "Rights-IntelDynaFeedsComp";

      if (!isCoreComp) {
        var meta = modId + " " + title;
        if (
          /Popup|Dialog|Modal|PopWindow|弹窗/i.test(meta) ||
          /Float|Suspension|Pendant|Floating|悬浮|挂件/i.test(meta) ||
          /lingxi|assistant|largemodel|灵犀/i.test(meta) ||
          /Seckill|Lottery|秒杀|抽爆品|抽奖/i.test(meta) ||
          /largemodel\/h5new\/assistant|isHalfScreen=1/i.test(specStr) ||
          specStr.indexOf("爆品秒杀") >= 0 ||
          specStr.indexOf("抽爆品") >= 0
        ) {
          changed = true;
          return null;
        }
      }

      if (!inst || !specStr) return item;

      var needSearchClean = modId === "Rights-IBuySearchEntryComp";
      var needUsValueClean = modId === "Rights-IntelUsValueComp";
      var needFeedsClean = modId === "Rights-IntelDynaFeedsComp";
      var needFloatClean = /"floatImgShow"\s*:\s*(?:"1"|1|true)/.test(specStr);

      if (!needSearchClean && !needUsValueClean && !needFeedsClean && !needFloatClean) {
        return item;
      }

      var spec;
      try {
        spec = JSON.parse(specStr);
      } catch (e) {
        return item;
      }
      if (!spec || typeof spec !== "object") return item;

      var specChanged = false;

      if (needSearchClean) {
        if (typeof spec.lingxiBg === "string" && spec.lingxiBg !== "") {
          spec.lingxiBg = "";
          specChanged = true;
        }
        if (typeof spec.lingxiUrl === "string" && spec.lingxiUrl !== "") {
          spec.lingxiUrl = "";
          specChanged = true;
        }
        if (typeof spec.searchShadedWords === "string" && spec.searchShadedWords !== "") {
          spec.searchShadedWords = "";
          specChanged = true;
        }
        if (typeof spec.searchBaseText === "string" && spec.searchBaseText !== "" && spec.searchBaseText !== "搜索") {
          spec.searchBaseText = "搜索";
          specChanged = true;
        }
        if (Array.isArray(spec.goodsList) && spec.goodsList.length > 0) {
          spec.goodsList = [];
          specChanged = true;
        }
      }

      if (needUsValueClean) {
        if (spec.noticeBar !== undefined && spec.noticeBar !== 0 && spec.noticeBar !== "0" && spec.noticeBar !== false) {
          spec.noticeBar = typeof spec.noticeBar === "string" ? "0" : 0;
          specChanged = true;
        }
        if (typeof spec.noticeContent === "string" && spec.noticeContent !== "") {
          spec.noticeContent = "";
          specChanged = true;
        }
        if (typeof spec.noticeLink === "string" && spec.noticeLink !== "") {
          spec.noticeLink = "";
          specChanged = true;
        }
      }

      if (needFeedsClean && Array.isArray(spec.goodsList)) {
        var feedsBefore = spec.goodsList.length;
        spec.goodsList = spec.goodsList.filter(function (card) {
          if (!card || typeof card !== "object") return true;
          var showType = String(card.showType);
          if (showType === "3" || showType === "5") return false;
          var desc = String(card.desc || "");
          var cf = card.childForm && typeof card.childForm === "object" ? card.childForm : null;
          var titles = desc + " " + (cf ? String(cf.gridTitle || "") + " " + String(cf.topTitle || "") + " " + String(cf.lineTitle || "") : "");
          if (/商家服务入口|精品热销|爆品热销|赢话费券/.test(titles)) return false;
          if (JSON.stringify(card).indexOf("赢话费券") >= 0) return false;
          return true;
        });
        if (spec.goodsList.length !== feedsBefore) specChanged = true;
      }

      if (needFloatClean) {
        if (clearMallFloatFlags(spec)) specChanged = true;
      }

      if (specChanged) {
        inst.specify = JSON.stringify(spec);
        changed = true;
      }

      return item;
    }

    var nextList = [];
    for (var i = 0; i < layout.instanceList.length; i += 1) {
      var group = layout.instanceList[i];
      if (Array.isArray(group)) {
        var nextGroup = [];
        for (var j = 0; j < group.length; j += 1) {
          var processed = processItem(group[j]);
          if (processed !== null) nextGroup.push(processed);
        }
        if (nextGroup.length > 0) {
          nextList.push(nextGroup);
        } else {
          changed = true;
        }
      } else {
        var single = processItem(group);
        if (single !== null) nextList.push(single);
      }
    }

    if (changed) {
      layout.instanceList = nextList;
    }
    return changed;
  }

  if (isPayPopupRequest || isCloudAdRequest || isMallLayoutRequest) {
    try {
      var plainData = JSON.parse(responseBody);
      if (!plainData || typeof plainData !== "object") {
        $done({});
        return;
      }
      if (isPayPopupRequest) {
        if (plainData.data === null || plainData.data === undefined) {
          $done({});
          return;
        }
        plainData.data = null;
      } else if (isCloudAdRequest) {
        if (!Array.isArray(plainData.body) || plainData.body.length === 0) {
          $done({});
          return;
        }
        plainData.body = [];
      } else if (isMallLayoutRequest) {
        if (!filterMallLayout(plainData)) {
          $done({});
          return;
        }
      }
      $done({ body: JSON.stringify(plainData) });
    } catch (plainErr) {
      console.log("[CMCC] " + url + " -> " + plainErr);
      $done({});
    }
    return;
  }

  var AES_KEY = "RYV0hCV1lV25KYVJ";
  var AES_IV = "VjFSQ1ZtVkQxRTlQ";
  var H5_AES_KEY = "UVic06tpXgMNiApm";
  var H5_AES_IV = "9791027341711819";
  var RECHARGE_AES_KEY = "043AOQGK6ykklyZA";

  var HOME_KEEP_ICONS = [
    "选靓号",
    "买手机",
    "套餐焕新",
    "套餐换新",
    "资费专区",
    "出境漫游",
    "一键查",
    "亲情网",
    "苹果直降",
    "服务大厅"
  ];

  var isNavigationRequest = /\/DN\/init\/getNavigation(?:\?|$)/i.test(url);
  var isBottomNavigationRequest = /\/DN\/bottomNavigationService\/getNavigationInfo(?:\?|$)/i.test(url);
  var isMyPageRequest = /\/DN\/myPageNew\/getMyPageNew(?:\?|$)/i.test(url);
  var isPointConfigRequest = /\/SHS\/codeTable\/getPointConfiqUration(?:\?|$)/i.test(url);
  var isFamilyCubeRequest = /\/DH\/MyPage\/getFamilyCube(?:\?|$)/i.test(url);
  var isOpenVipAssetRequest = /\/(?:SHS\/meterAssets\/query|v1\/SHE\/unused\/query)(?:\?|$)/i.test(url);
  var isRechargeRequest = /\/i\/v1\/cust\/(?:aiMainQry|iopBatchQry)\//i.test(url);
  var isH5ServicePageRequest = /^https:\/\/h\.app\.coc\.10086\.cn\/biz-orange\/DA\/baseServiceFunction\/getAdverList(?:\?|$)/i.test(url);
  var isH5Request =
    isH5ServicePageRequest ||
    isFamilyCubeRequest ||
    /\/(?:DH\/(?:message_query\/message\/query\/list|myCardVoucher\/getBannerList)|DA\/commonBoard\/getCommonBoard)(?:\?|$)/i.test(url);

  function getHeader(headers, wanted) {
    if (!headers) return undefined;
    wanted = wanted.toLowerCase();
    for (var name in headers) {
      if (Object.prototype.hasOwnProperty.call(headers, name) && name.toLowerCase() === wanted) return headers[name];
    }
    return undefined;
  }

  function setHeader(headers, wanted, value) {
    var lower = wanted.toLowerCase();
    for (var name in headers) {
      if (Object.prototype.hasOwnProperty.call(headers, name) && name.toLowerCase() === lower) {
        headers[name] = value;
        return;
      }
    }
    headers[wanted] = value;
  }

  function deleteHeader(headers, wanted) {
    var lower = wanted.toLowerCase();
    for (var name in headers) {
      if (Object.prototype.hasOwnProperty.call(headers, name) && name.toLowerCase() === lower) delete headers[name];
    }
  }

  var xPen = isRechargeRequest ? "" : String(getHeader($response.headers, "x-pen"));

  if (
    (!isRechargeRequest && isH5Request && xPen !== "1") ||
    (!isRechargeRequest && !isH5Request && xPen !== "14")
  ) {
    $done({});
    return;
  }

  var encoder = new TextEncoder();
  var decoder = new TextDecoder();
  var utf8Encode = function (text) { return encoder.encode(text); };
  var utf8Decode = function (bytes) { return decoder.decode(bytes); };

  var BASE64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  var BASE64_DECODE = (function () {
    var map = [];
    for (var i = 0; i < 64; i++) map[BASE64.charCodeAt(i)] = i;
    return map;
  })();

  function base64Decode(text) {
    text = String(text).replace(/\s+/g, "");
    var length = text.length;
    if (!length || length % 4 !== 0) throw new Error("base64");
    var padding = text.charCodeAt(length - 1) === 61
      ? (text.charCodeAt(length - 2) === 61 ? 2 : 1)
      : 0;
    var bytes = new Uint8Array((length >>> 2) * 3 - padding);
    var output = 0;
    for (var i = 0; i < length; i += 4) {
      var c0 = BASE64_DECODE[text.charCodeAt(i)];
      var c1 = BASE64_DECODE[text.charCodeAt(i + 1)];
      var code2 = text.charCodeAt(i + 2);
      var code3 = text.charCodeAt(i + 3);
      var c2 = code2 === 61 ? 0 : BASE64_DECODE[code2];
      var c3 = code3 === 61 ? 0 : BASE64_DECODE[code3];
      if (
        c0 === undefined ||
        c1 === undefined ||
        c2 === undefined ||
        c3 === undefined
      ) throw new Error("base64");
      var value = (c0 << 18) | (c1 << 12) | (c2 << 6) | c3;
      bytes[output++] = (value >>> 16) & 0xff;
      if (code2 !== 61) bytes[output++] = (value >>> 8) & 0xff;
      if (code3 !== 61) bytes[output++] = value & 0xff;
    }
    return bytes;
  }

  function base64Encode(bytes) {
    var text = "";
    for (var i = 0; i < bytes.length; i += 3) {
      var a = bytes[i];
      var b = i + 1 < bytes.length ? bytes[i + 1] : 0;
      var c = i + 2 < bytes.length ? bytes[i + 2] : 0;
      var value = (a << 16) | (b << 8) | c;
      text += BASE64.charAt((value >>> 18) & 0x3f);
      text += BASE64.charAt((value >>> 12) & 0x3f);
      text += i + 1 < bytes.length ? BASE64.charAt((value >>> 6) & 0x3f) : "=";
      text += i + 2 < bytes.length ? BASE64.charAt(value & 0x3f) : "=";
    }
    return text;
  }

  function aesCbcEncrypt(bytes, key, iv) {
    return $crypto.aes.encrypt(bytes, { mode: "cbc", key: key, iv: iv, padding: "pkcs7" }).ciphertext;
  }

  function aesCbcDecrypt(bytes, key, iv) {
    return $crypto.aes.decrypt(bytes, { mode: "cbc", key: key, iv: iv, padding: "pkcs7" });
  }

  function leftRotate(value, count) {
    return ((value << count) | (value >>> (32 - count))) >>> 0;
  }

  function md5(text) {
    var bytes = Array.from(utf8Encode(text));
    var bitLength = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    var low = bitLength >>> 0;
    var high = Math.floor(bitLength / 0x100000000) >>> 0;
    for (var i = 0; i < 4; i++) bytes.push((low >>> (8 * i)) & 0xff);
    for (i = 0; i < 4; i++) bytes.push((high >>> (8 * i)) & 0xff);

    var shifts = [
      7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22,
      5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20,
      4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23,
      6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21
    ];
    var constants = [];
    for (i = 0; i < 64; i++) constants[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;

    var a0 = 0x67452301;
    var b0 = 0xefcdab89;
    var c0 = 0x98badcfe;
    var d0 = 0x10325476;

    for (var offset = 0; offset < bytes.length; offset += 64) {
      var words = new Array(16);
      for (i = 0; i < 16; i++) {
        var at = offset + i * 4;
        words[i] = (bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16) | (bytes[at + 3] << 24)) >>> 0;
      }
      var a = a0;
      var b = b0;
      var c = c0;
      var d = d0;
      for (i = 0; i < 64; i++) {
        var f;
        var g;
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
        var oldD = d;
        d = c;
        c = b;
        var sum = (a + (f >>> 0) + constants[i] + words[g]) >>> 0;
        b = (b + leftRotate(sum, shifts[i])) >>> 0;
        a = oldD;
      }
      a0 = (a0 + a) >>> 0;
      b0 = (b0 + b) >>> 0;
      c0 = (c0 + c) >>> 0;
      d0 = (d0 + d) >>> 0;
    }

    function littleEndianHex(value) {
      var result = "";
      for (var i = 0; i < 4; i++) result += ("0" + ((value >>> (i * 8)) & 0xff).toString(16)).slice(-2);
      return result;
    }

    return littleEndianHex(a0) + littleEndianHex(b0) + littleEndianHex(c0) + littleEndianHex(d0);
  }

  function decryptJson(ciphertext, keyText, ivText) {
    return JSON.parse(
      utf8Decode(
        aesCbcDecrypt(
          base64Decode(ciphertext),
          utf8Encode(keyText),
          utf8Encode(ivText)
        )
      )
    );
  }

  function encryptJson(payload, keyText, ivText) {
    return base64Encode(
      aesCbcEncrypt(
        utf8Encode(JSON.stringify(payload)),
        utf8Encode(keyText),
        utf8Encode(ivText)
      )
    );
  }

  function signedResult(body) {
    var nonce = getHeader($request.headers, "x-nonce");
    var hasOrigToken = getHeader($response.headers, "r-token") !== undefined;
    if ((nonce === undefined || nonce === null || nonce === "") && hasOrigToken) {
      throw new Error("nonce");
    }

    var headers = {};
    var originalHeaders = $response.headers || {};
    for (var name in originalHeaders) {
      if (Object.prototype.hasOwnProperty.call(originalHeaders, name)) {
        headers[name] = originalHeaders[name];
      }
    }
    if (nonce !== undefined && nonce !== null && nonce !== "") {
      setHeader(headers, "r-token", md5(String(nonce) + "+" + body));
    }
    deleteHeader(headers, "content-length");
    return { body: body, headers: headers };
  }

  function isWaterfallArea(area) {
    if (!area) return false;
    if (String(area.waterfall) === "1") return true;

    if (Array.isArray(area.additionInfo)) {
      for (var index = 0; index < area.additionInfo.length; index += 1) {
        var item = area.additionInfo[index];
        if (
          String(item && item.name).toLowerCase() === "waterfall" &&
          String(item && item.value) === "1"
        ) return true;
      }
    }

    return !!(
      area.additionInfoMap &&
      String(area.additionInfoMap.waterfall) === "1"
    );
  }

  function isKeepHomeIcon(adver) {
    if (!adver || typeof adver !== "object") return false;
    for (var prop in adver) {
      if (!Object.prototype.hasOwnProperty.call(adver, prop)) continue;
      if (/url|link|href|action|img|pic|icon|id|code|type/i.test(prop)) continue;
      var val = adver[prop];
      if (typeof val !== "string" || !val) continue;
      if (val.indexOf("宽带") >= 0) return true;
      for (var i = 0; i < HOME_KEEP_ICONS.length; i += 1) {
        if (val.indexOf(HOME_KEEP_ICONS[i]) >= 0) return true;
      }
    }
    return false;
  }

  function cleanHomeIconMarks(adverList) {
    var changed = false;
    adverList.forEach(function (adver) {
      if (
        String(adver && adver.cornerIsShow) !== "1" &&
        String(adver && adver.vCornerMarkShow) !== "1" &&
        !String(adver && adver.vCornerMark || "")
      ) return;
      adver.cornerIsShow = "0";
      adver.vCornerMarkShow = "0";
      adver.vCornerMark = "";
      changed = true;
    });
    return changed;
  }

  function clearOpenVipBadge(obj) {
    var changed = false;
    if (!obj || typeof obj !== "object") return false;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i += 1) {
        if (clearOpenVipBadge(obj[i])) changed = true;
      }
      return changed;
    }
    var hitOpenVip = false;
    for (var key in obj) {
      if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
      var val = obj[key];
      if (val && typeof val === "object") {
        if (clearOpenVipBadge(val)) changed = true;
      } else if (typeof val === "string" && !/url|link|href|action/i.test(key)) {
        var trimmed = val.trim();
        if (
          trimmed === "开通会员" ||
          (/corner|badge|mark|tag|label|tip|bubble|sub|btn/i.test(key) && trimmed.indexOf("开通会员") >= 0)
        ) {
          obj[key] = "";
          hitOpenVip = true;
          changed = true;
        }
      }
    }
    if (hitOpenVip) {
      for (var flagKey in obj) {
        if (!Object.prototype.hasOwnProperty.call(obj, flagKey)) continue;
        if (
          /(?:corner|badge|mark|tag|bubble|tip).*(?:show|flag|visible|status)|(?:show|is|has).*(?:corner|badge|mark|tag|bubble|tip)|^cornerIsShow$|^vCornerMarkShow$/i.test(flagKey)
        ) {
          var flagVal = obj[flagKey];
          if (flagVal === true) {
            obj[flagKey] = false;
            changed = true;
          } else if (flagVal === 1 || flagVal === "1") {
            obj[flagKey] = typeof flagVal === "number" ? 0 : "0";
            changed = true;
          }
        }
      }
    }
    return changed;
  }

  function filterOpenVipAssets(payload) {
    var body = payload && payload.rspBody;
    if (!body || typeof body !== "object") return false;
    return clearOpenVipBadge(body);
  }

  function filterHomePage(payload) {
    var body = payload && payload.rspBody;
    if (!body || !Array.isArray(body.areaList)) return false;
    var changed = false;

    var removedAreas = {
      "20250923002": true,
      "20260529002": true,
      "20260508002": true,
      "20241010002": true,
      "20250609002": true,
      "20250929002": true,
      "20241115002": true,
      "20241213006": true,
      "20241115004": true,
      "20241119002": true
    };
    var before = body.areaList.length;
    body.areaList = body.areaList.filter(function (area) {
      return (
        !removedAreas[String(area && area.areaId)] &&
        !isWaterfallArea(area)
      );
    });
    changed = body.areaList.length !== before;
    var pageNo = Number(body.lastPageNo);

    if (
      (pageNo === 1 || (body.areaList.length === 0 && pageNo > 1)) &&
      body.lastPage !== true
    ) {
      body.lastPage = true;
      changed = true;
    }

    body.areaList.forEach(function (area) {
      var areaId = String(area && area.areaId);
      if (!Array.isArray(area.moduleList)) return;

      if (areaId === "20250829002") {
        var moduleCount = area.moduleList.length;
        area.moduleList = area.moduleList.filter(function (module) {
          return String(module && module.moduleId) !== "XBYYW01";
        });
        if (area.moduleList.length !== moduleCount) changed = true;

        var topSwitchByTabId = {
          "1": "HideTopFamily",
          "2": "HideTopAge",
          "3": "HideTopPhone",
          "4": "HideTopNearby",
          "5": "HideTopAI"
        };
        area.moduleList.forEach(function (module) {
          if (String(module && module.moduleId) !== "XBTB01" || !Array.isArray(module.codeTableList)) return;
          var tabCount = module.codeTableList.length;
          module.codeTableList = module.codeTableList.filter(function (tab) {
            var tabId = String(tab && tab.tabId);
            if (tabId === "6") return false;
            var switchName = topSwitchByTabId[tabId];
            return !switchName || !enabled(switchName);
          });
          if (module.codeTableList.length !== tabCount) changed = true;
        });
      }

      if (areaId === "20250829004") {
        area.moduleList.forEach(function (module) {
          if (String(module && module.moduleId) !== "XBAN01" || !Array.isArray(module.adverList)) return;
          var adCount = module.adverList.length;
          module.adverList = module.adverList.filter(function (adver) {
            return JSON.stringify(adver).indexOf("签到") < 0;
          });
          if (module.adverList.length !== adCount) changed = true;
        });
      }

      if (areaId === "20250829008") {
        area.moduleList.forEach(function (module) {
          if (String(module && module.moduleId) !== "XBZB01" || !Array.isArray(module.adverList)) return;
          var iconCount = module.adverList.length;
          module.adverList = module.adverList.filter(isKeepHomeIcon);
          if (module.adverList.length !== iconCount) changed = true;
          if (cleanHomeIconMarks(module.adverList)) changed = true;
        });
      }

      area.moduleList.forEach(function (module) {
        if (!Array.isArray(module && module.adverList) || module.adverList.length < 10) return;
        var listStr = JSON.stringify(module.adverList);
        if (listStr.indexOf("选靓号") >= 0 && listStr.indexOf("服务大厅") >= 0) {
          var beforeLen = module.adverList.length;
          module.adverList = module.adverList.filter(isKeepHomeIcon);
          if (module.adverList.length !== beforeLen) changed = true;
          if (cleanHomeIconMarks(module.adverList)) changed = true;
        }
      });
    });

    if (clearOpenVipBadge(body)) changed = true;
    return changed;
  }

  function filterCareHome(payload) {
    var body = payload && payload.rspBody;
    if (!body || typeof body !== "object") return false;
    var changed = false;

    var blockSectionRe = /银发学堂|娱乐专区|爱家健康|生活交费|生活缴费|和美乡途/;
    var blockBtnRe = /签到有礼|我的卡券|积分商城/;

    function filterCareList(list) {
      if (!Array.isArray(list)) return list;
      var before = list.length;
      var next = list.filter(function (item) {
        if (!item || typeof item !== "object") return true;
        var str = JSON.stringify(item);
        if (str.indexOf("已订业务") >= 0 || str.indexOf("交费历史") >= 0) return true;
        return !blockSectionRe.test(str);
      });
      if (next.length !== before) changed = true;

      next.forEach(function (item) {
        if (!item || typeof item !== "object") return;
        if (Array.isArray(item.moduleList)) {
          var modBefore = item.moduleList.length;
          item.moduleList = item.moduleList.filter(function (mod) {
            if (!mod || typeof mod !== "object") return true;
            var modStr = JSON.stringify(mod);
            if (modStr.indexOf("已订业务") >= 0 || modStr.indexOf("交费历史") >= 0) return true;
            return !blockSectionRe.test(modStr);
          });
          if (item.moduleList.length !== modBefore) changed = true;

          item.moduleList.forEach(function (mod) {
            if (!mod || typeof mod !== "object") return;
            var listKeys = ["adverList", "iconList", "menuList", "itemList", "list"];
            for (var k = 0; k < listKeys.length; k += 1) {
              var lk = listKeys[k];
              if (!Array.isArray(mod[lk])) continue;
              var itemBefore = mod[lk].length;
              mod[lk] = mod[lk].filter(function (entry) {
                if (!entry || typeof entry !== "object") return true;
                var entryStr = JSON.stringify(entry);
                return !blockBtnRe.test(entryStr) && !blockSectionRe.test(entryStr);
              });
              if (mod[lk].length !== itemBefore) changed = true;
            }
          });
        }
      });

      var afterEmpty = next.length;
      next = next.filter(function (item) {
        return !Array.isArray(item && item.moduleList) || item.moduleList.length > 0;
      });
      if (next.length !== afterEmpty) changed = true;

      return next;
    }

    if (Array.isArray(body.areaList)) {
      body.areaList = filterCareList(body.areaList);
    }

    for (var key in body) {
      if (!Object.prototype.hasOwnProperty.call(body, key) || key === "areaList") continue;
      if (Array.isArray(body[key])) {
        var arrBefore = body[key].length;
        body[key] = body[key].filter(function (entry) {
          if (!entry || typeof entry !== "object") return true;
          var entryStr = JSON.stringify(entry);
          return !blockSectionRe.test(entryStr) && !blockBtnRe.test(entryStr);
        });
        if (body[key].length !== arrBefore) changed = true;
      }
    }

    if (clearItemMarks(body)) changed = true;
    return changed;
  }

  function shouldHideTopTab(tab) {
    var channelId = String(tab && tab.channelId || "");
    if (channelId === "P00000063396") return enabled("HideTopFamily");
    if (channelId === "P00000063397") return enabled("HideTopAge");
    if (channelId === "P00000090722") return enabled("HideTopPhone");
    if (channelId === "P00000090723") return enabled("HideTopNearby");
    if (channelId === "P00000091556") return true;
    return false;
  }

  function matchTabLabel(tab, keyword) {
    if (!tab || typeof tab !== "object") return false;
    for (var prop in tab) {
      if (!Object.prototype.hasOwnProperty.call(tab, prop)) continue;
      if (typeof tab[prop] !== "string") continue;
      if (/name|title|text|label/i.test(prop) && tab[prop].indexOf(keyword) >= 0) return true;
      if (tab[prop].trim() === keyword) return true;
    }
    return false;
  }

  function cleanBottomNavigation(config) {
    if (!config || !Array.isArray(config.navigationList)) return false;
    var changed = false;
    var nextList = [];
    var bubbleTextKeys = ["bubble", "bubbleText1", "bubbleText2", "bubbleText3", "bubbleText4", "bubbleText5"];

    config.navigationList.forEach(function (tab) {
      if (String(tab && tab.iconType) === "7") {
        changed = true;
        return;
      }
      if (matchTabLabel(tab, "通信")) {
        changed = true;
        return;
      }
      if (tab && (String(tab.lingxiFlag) === "1" || tab.lingxiFlag === true)) {
        tab.lingxiFlag = typeof tab.lingxiFlag === "boolean"
          ? false
          : (typeof tab.lingxiFlag === "number" ? 0 : "0");
        changed = true;
      }
      if (tab && String(tab.bubbleShow) === "1") {
        tab.bubbleShow = "0";
        changed = true;
      }
      if (tab) {
        for (var i = 0; i < bubbleTextKeys.length; i += 1) {
          var key = bubbleTextKeys[i];
          if (Object.prototype.hasOwnProperty.call(tab, key) && tab[key] !== "" && tab[key] !== null) {
            tab[key] = "";
            changed = true;
          }
        }
        for (var prop in tab) {
          if (!Object.prototype.hasOwnProperty.call(tab, prop)) continue;
          var val = tab[prop];
          if (typeof val === "string" && val.trim() === "打电话") {
            tab[prop] = "";
            changed = true;
          } else if (/corner|badge|redDot|redPoint/i.test(prop) && !/radius|color|size|width|height/i.test(prop)) {
            if (val === "1" || val === 1) {
              tab[prop] = typeof val === "number" ? 0 : "0";
              changed = true;
            } else if (val === true) {
              tab[prop] = false;
              changed = true;
            } else if (typeof val === "string" && val !== "" && val !== "0") {
              tab[prop] = "";
              changed = true;
            }
          }
        }
      }
      nextList.push(tab);
    });
    if (changed) config.navigationList = nextList;
    return changed;
  }

  function filterNavigation(payload) {
    var body = payload && payload.rspBody;
    if (!body) return false;
    var changed = false;

    var topTabs = body.labelList && body.labelList.topTabList;
    if (Array.isArray(topTabs)) {
      var topCount = topTabs.length;
      body.labelList.topTabList = topTabs.filter(function (tab) {
        return !shouldHideTopTab(tab);
      });
      if (body.labelList.topTabList.length !== topCount) changed = true;
    }

    if (cleanBottomNavigation(body)) changed = true;
    if (cleanBottomNavigation(body.bnavigationService)) changed = true;
    if (Array.isArray(body.configProvinceList)) {
      body.configProvinceList.forEach(function (config) {
        if (cleanBottomNavigation(config)) changed = true;
      });
    }

    return changed;
  }

  function filterSearchWords(payload) {
    var body = payload && payload.rspBody;
    if (!body || !Array.isArray(body.searchWordList) || body.searchWordList.length === 0) return false;
    body.searchWordList = [];
    return true;
  }

  function clearItemMarks(obj) {
    var changed = false;
    if (!obj || typeof obj !== "object") return false;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i += 1) {
        if (clearItemMarks(obj[i])) changed = true;
      }
      return changed;
    }
    for (var key in obj) {
      if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
      var val = obj[key];
      if (val && typeof val === "object") {
        if (clearItemMarks(val)) changed = true;
      } else if (
        /corner|badge|redDot|redPoint|dotShow|showDot|isRed|showRed|bubbleShow|markText|tagText|labelText|tipText|subscript|pointShow|pointFlag/i.test(key) &&
        !/radius|color|size|width|height|style/i.test(key)
      ) {
        if (val === true) {
          obj[key] = false;
          changed = true;
        } else if (val === 1 || val === "1") {
          obj[key] = typeof val === "number" ? 0 : "0";
          changed = true;
        } else if (typeof val === "string" && val !== "" && val !== "0") {
          obj[key] = "";
          changed = true;
        }
      } else if (typeof val === "string" && !/url|link|href|action|id|code|type/i.test(key)) {
        var trimmed = val.trim();
        var lower = trimmed.toLowerCase();
        if (
          trimmed === "4张网" ||
          lower === "hot" ||
          trimmed === "开通会员" ||
          trimmed === "去查看" ||
          (trimmed === "充值" && /corner|badge|tag|mark|label|tip|bubble|sub|icon|red|dot|point/i.test(key))
        ) {
          obj[key] = "";
          changed = true;
        }
      }
    }
    return changed;
  }

  function isMyServiceBlock(str) {
    return str.indexOf("我的服务") >= 0 && (str.indexOf("服务大厅") >= 0 || str.indexOf("余量查询") >= 0);
  }

  function isVideoEquityContainer(str) {
    if (!str || isMyServiceBlock(str)) return false;
    return (
      str.indexOf("我的视频权益") >= 0 ||
      str.indexOf("视频权益") >= 0 ||
      str.indexOf("进入视频专区") >= 0 ||
      /miguvideo|aikan|mgsuggest|videoRights|videoEquity/i.test(str) ||
      (str.indexOf("cube") >= 0 && str.indexOf("视频") >= 0)
    );
  }

  function removeVideoEquityContainers(obj) {
    var changed = false;
    if (!obj || typeof obj !== "object") return false;
    if (Array.isArray(obj)) {
      for (var i = obj.length - 1; i >= 0; i -= 1) {
        var item = obj[i];
        if (!item || typeof item !== "object") continue;
        var itemStr = JSON.stringify(item);
        if (!isMyServiceBlock(itemStr) && isVideoEquityContainer(itemStr)) {
          obj.splice(i, 1);
          changed = true;
        } else if (removeVideoEquityContainers(item)) {
          changed = true;
        }
      }
      return changed;
    }
    for (var key in obj) {
      if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
      var val = obj[key];
      if (val && typeof val === "object") {
        if (removeVideoEquityContainers(val)) changed = true;
      }
    }
    return changed;
  }

  function filterPointConfig(payload) {
    var body = payload && payload.rspBody;
    if (!body || typeof body !== "object") return false;
    if (Array.isArray(body)) {
      if (body.length === 0) return false;
      payload.rspBody = [];
      return true;
    }
    var changed = false;
    var hasArray = false;
    for (var key in body) {
      if (!Object.prototype.hasOwnProperty.call(body, key)) continue;
      if (Array.isArray(body[key])) {
        hasArray = true;
        if (body[key].length > 0) {
          body[key] = [];
          changed = true;
        }
      }
    }
    if (clearItemMarks(body)) changed = true;
    if (!hasArray && !changed && Object.keys(body).length > 0) {
      payload.rspBody = {};
      changed = true;
    }
    return changed;
  }

  function filterFamilyCube(payload) {
    var body = payload && payload.rspBody;
    if (!body || typeof body !== "object") return false;
    var changed = false;
    if (removeVideoEquityContainers(body)) changed = true;
    if (clearItemMarks(body)) changed = true;
    return changed;
  }

  function filterMyPage(payload) {
    var body = payload && payload.rspBody;
    if (!body || typeof body !== "object") return false;

    var hideRing = enabled("HideMineRing");
    var changed = false;

    for (var key in body) {
      if (!Object.prototype.hasOwnProperty.call(body, key) || key === "areaList") continue;
      var val = body[key];
      if (!val || typeof val !== "object") continue;
      if (JSON.stringify(val).indexOf("满意吗") >= 0) {
        delete body[key];
        changed = true;
      }
    }

    if (!Array.isArray(body.areaList)) return changed;

    var removedAreas = {
      "20260610006": true,
      "20230721008": true,
      "20230721012": true,
      "20251024002": true,
      "20230721020": true,
      "20251230002": true,
      "20240624002": true,
      "20250219002": true,
      "20230721040": true,
      "20230928004": true,
      "20240708002": true,
      "20230721034": true
    };

    function shouldRemoveBlock(areaId, str) {
      if (!str) return false;
      if (isMyServiceBlock(str)) return false;
      if (str.indexOf("我的彩铃") >= 0) return hideRing;
      if (
        str.indexOf("每日福利专区") >= 0 ||
        isVideoEquityContainer(str) ||
        str.indexOf("我的集团") >= 0 ||
        str.indexOf("我的商城") >= 0 ||
        str.indexOf("咪咕爱看") >= 0 ||
        str.indexOf("通话新体验") >= 0
      ) return true;
      return !!(removedAreas[areaId] || str.indexOf("满意吗") >= 0);
    }

    var before = body.areaList.length;
    body.areaList = body.areaList.filter(function (area) {
      var areaId = String(area && area.areaId);
      var areaStr = area ? JSON.stringify(area) : "";
      return !shouldRemoveBlock(areaId, areaStr);
    });
    if (body.areaList.length !== before) changed = true;

    body.areaList.forEach(function (area) {
      if (!Array.isArray(area && area.moduleList)) return;
      var modBefore = area.moduleList.length;
      area.moduleList = area.moduleList.filter(function (module) {
        var modStr = module ? JSON.stringify(module) : "";
        return !shouldRemoveBlock("", modStr);
      });
      if (area.moduleList.length !== modBefore) changed = true;
    });

    var afterEmpty = body.areaList.length;
    body.areaList = body.areaList.filter(function (area) {
      return !Array.isArray(area && area.moduleList) || area.moduleList.length > 0;
    });
    if (body.areaList.length !== afterEmpty) changed = true;

    body.areaList.forEach(function (area) {
      if (clearItemMarks(area)) changed = true;
    });

    return changed;
  }

  function filterServicePages(payload) {
    var body = payload && payload.rspBody;
    if (!body || !Array.isArray(body.areaList)) return false;
    var isRemainingPage = String(body.pageCode) === "00028";
    var isBalancePage = String(body.pageCode) === "00040";

    var waterfallAreas = {
      "20260320004": true,
      "20260320008": true,
      "20260320012": true,
      "20260320016": true,
      "20260320020": true
    };
    var waterfallFloors = {
      "20260320006": true,
      "20260320010": true,
      "20260320014": true,
      "20260320018": true,
      "20260320022": true
    };
    var clearWaterfall = !!(
      body.waterfall &&
      waterfallFloors[String(body.waterfall.floorCode)]
    );
    if (!clearWaterfall) {
      for (var areaIndex = 0; areaIndex < body.areaList.length; areaIndex += 1) {
        var areaId = String(body.areaList[areaIndex] && body.areaList[areaIndex].areaId);
        if (waterfallAreas[areaId]) {
          clearWaterfall = true;
          break;
        }
      }
    }

    var removedAreas = {
      "20230515006": true,
      "20230609002": true,
      "20230515007": true,
      "20230621006": true,
      "20230621010": true,
      "20230621014": true,
      "20230621022": true,
      "20230621026": true,
      "20230621030": true,
      "20230515017": true,
      "20230515018": true,
      "20230719002": true,
      "20240513002": true,
      "20230719004": true,
      "20260320004": true,
      "20260320008": true,
      "20260320012": true,
      "20260320016": true,
      "20260320020": true
    };
    if (isRemainingPage) {
      removedAreas["20230515019"] = true;
      removedAreas["20230612004"] = true;
    }
    if (isBalancePage) removedAreas["20230719010"] = true;

    var before = body.areaList.length;
    body.areaList = body.areaList.filter(function (area) {
      return !removedAreas[String(area && area.areaId)];
    });
    var changed = body.areaList.length !== before;

    if (
      clearWaterfall &&
      body.waterfall !== null &&
      body.waterfall !== undefined
    ) {
      body.waterfall = null;
      changed = true;
    }

    body.areaList.forEach(function (area) {
      if (!Array.isArray(area && area.moduleList)) return;
      var areaId = String(area.areaId);

      if (isRemainingPage && areaId === "20230510013") {
        area.moduleList.forEach(function (module) {
          if (!Array.isArray(module && module.adverList)) return;
          var adCount = module.adverList.length;
          module.adverList = module.adverList.filter(function (adver) {
            var markId = String(adver && adver.markId);
            return markId !== "1392480007" && markId !== "1392480008" && markId !== "1065770457";
          });
          if (module.adverList.length !== adCount) changed = true;
        });
      }

      if (areaId === "20230515002") {
        area.moduleList.forEach(function (module) {
          if (!Array.isArray(module && module.adverList)) return;
          var adCount = module.adverList.length;
          module.adverList = module.adverList.filter(function (adver) {
            return (
              String(adver && adver.markId) !== "1066197397" &&
              String(adver && adver.vSubject2) !== "领取本月红包"
            );
          });
          if (module.adverList.length !== adCount) changed = true;
        });
      }

      if (areaId === "20230515008") {
        var moduleCount = area.moduleList.length;
        area.moduleList.forEach(function (module) {
          if (!Array.isArray(module && module.adverList)) return;
          var adCount = module.adverList.length;
          module.adverList = module.adverList.filter(function (adver) {
            return String(adver && adver.markId) !== "1535899052";
          });
          if (module.adverList.length !== adCount) changed = true;
        });
        area.moduleList = area.moduleList.filter(function (module) {
          return (
            String(module && module.moduleId) !== "market-banner-1-001" &&
            (!Array.isArray(module && module.adverList) || module.adverList.length > 0)
          );
        });
        if (area.moduleList.length !== moduleCount) changed = true;
      }
    });

    return changed;
  }

  function filterMessageRecommendations(payload) {
    var body = payload && payload.rspBody;
    if (!body || typeof body !== "object") return false;
    var changed = false;

    for (var category in body) {
      if (!Object.prototype.hasOwnProperty.call(body, category) || !Array.isArray(body[category])) continue;
      var before = body[category].length;
      body[category] = body[category].filter(function (message) {
        if (String(message && message.messageId) === "1541887004") return false;
        if (String(message && message.isAdvert) === "1") return false;
        return true;
      });
      if (body[category].length !== before) changed = true;
    }

    return changed;
  }

  function filterCouponRecommendations(payload) {
    var body = payload && payload.rspBody;
    if (!body || !Array.isArray(body.adverList) || body.adverList.length === 0) return false;
    body.adverList = [];
    return true;
  }

  function filterRechargeCommonBoard(payload) {
    var body = payload && payload.rspBody;
    if (!body || !Array.isArray(body.commonBoardDbList)) return false;
    var before = body.commonBoardDbList.length;
    body.commonBoardDbList = body.commonBoardDbList.filter(function (item) {
      return String(item && item.advLocation) !== "1";
    });
    return body.commonBoardDbList.length !== before;
  }

  function filterRechargePage(url, payload) {
    if (/\/i\/v1\/cust\/aiMainQry\//i.test(url)) {
      if (!payload || String(payload.showFlag) === "0") return false;
      payload.showFlag = "0";
      return true;
    }

    if (/\/i\/v1\/cust\/iopBatchQry\//i.test(url)) {
      if (
        !payload ||
        !Array.isArray(payload.specialOfferZone) ||
        payload.specialOfferZone.length === 0
      ) return false;
      payload.specialOfferZone = [];
      return true;
    }

    return false;
  }

  function filterStartInit(payload) {
    var body = payload && payload.rspBody;
    if (!body || typeof body !== "object") return false;
    var changed = false;

    var topClearKeys = [
      "startImgurl",
      "actionUrl",
      "marketId",
      "videoUrl",
      "videoMarketId"
    ];
    for (var i = 0; i < topClearKeys.length; i += 1) {
      var key = topClearKeys[i];
      if (Object.prototype.hasOwnProperty.call(body, key) && body[key] !== "") {
        body[key] = "";
        changed = true;
      }
    }

    if (
      Object.prototype.hasOwnProperty.call(body, "sdkAdWaitTime") &&
      Number(body.sdkAdWaitTime) !== 0
    ) {
      body.sdkAdWaitTime = 0;
      changed = true;
    }

    var info = body.startImgInfo;
    if (info && typeof info === "object") {
      var infoClearKeys = [
        "startImgurl",
        "actionUrl",
        "marketId",
        "videoUrl",
        "videoActionUrl",
        "videoJumpText",
        "videoMarketId",
        "markTittle",
        "jumpText",
        "fullScreenJumpText"
      ];
      for (var j = 0; j < infoClearKeys.length; j += 1) {
        var infoKey = infoClearKeys[j];
        if (Object.prototype.hasOwnProperty.call(info, infoKey) && info[infoKey] !== "") {
          info[infoKey] = "";
          changed = true;
        }
      }
      if (Object.prototype.hasOwnProperty.call(info, "isOrFrequency") && String(info.isOrFrequency) !== "0") {
        info.isOrFrequency = "0";
        changed = true;
      }
      if (String(info.showSeconds || "") !== "0") {
        info.showSeconds = "0";
        changed = true;
      }

      var elementMap = info.elementMap;
      if (elementMap && typeof elementMap === "object") {
        var mapClearKeys = [
          "mobileImage",
          "ipadImage",
          "vLinkUrl",
          "imgId",
          "activityName",
          "vSubject",
          "activityJumpText"
        ];
        for (var k = 0; k < mapClearKeys.length; k += 1) {
          var mapKey = mapClearKeys[k];
          if (
            Object.prototype.hasOwnProperty.call(elementMap, mapKey) &&
            elementMap[mapKey] !== ""
          ) {
            elementMap[mapKey] = "";
            changed = true;
          }
        }
        if (
          Object.prototype.hasOwnProperty.call(elementMap, "showType") &&
          String(elementMap.showType) !== "0"
        ) {
          elementMap.showType = "0";
          changed = true;
        }
      }
    }

    return changed;
  }

  function filterAggregationData(payload) {
    var body = payload && payload.rspBody;
    if (!body) return false;
    var changed = false;

    var deleteKeys = [
      "topPullSecond",
      "notSufficientFundsAdver",
      "suspensionAdver",
      "iopBirthdayPopup",
      "iopBridalGiftPopup",
      "cardPopup",
      "cardReminderPopup",
      "esimPopup",
      "lingxiEpiphany",
      "maskedInfoDbList",
      "drawerOpens",
      "englishPop",
      "uighurDrop"
    ];
    for (var i = 0; i < deleteKeys.length; i += 1) {
      var key = deleteKeys[i];
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        delete body[key];
        changed = true;
      }
    }

    if (Array.isArray(body.popUpList)) {
      var popupCount = body.popUpList.length;
      body.popUpList = body.popUpList.filter(function (item) {
        return String(item && item.isAdvert) !== "1";
      });
      if (body.popUpList.length !== popupCount) changed = true;
    }

    var provinceConfig = body.provinceCodeChanage;
    if (provinceConfig && Array.isArray(provinceConfig.areaList)) {
      provinceConfig.areaList.forEach(function (area) {
        if (!Array.isArray(area.moduleList)) return;
        area.moduleList.forEach(function (module) {
          if (!Array.isArray(module.adverList)) return;
          var before = module.adverList.length;
          module.adverList = module.adverList.filter(function (adver) {
            return JSON.stringify(adver).indexOf("签到") < 0;
          });
          if (module.adverList.length !== before) changed = true;
        });
      });
    }

    if (clearOpenVipBadge(body)) changed = true;
    return changed;
  }

  try {
    if (isRechargeRequest) {
      var rechargeEnvelope = JSON.parse(responseBody);
      var rechargeOutParam =
        rechargeEnvelope &&
        rechargeEnvelope.data &&
        rechargeEnvelope.data.outParam;
      if (typeof rechargeOutParam !== "string" || rechargeOutParam === "") {
        $done({});
        return;
      }

      var rechargeCiphertext = utf8Decode(
        base64Decode(rechargeOutParam.replace(/\s/g, ""))
      ).replace(/\s/g, "");
      var rechargePayload = decryptJson(
        rechargeCiphertext,
        RECHARGE_AES_KEY,
        RECHARGE_AES_KEY
      );
      if (!filterRechargePage(url, rechargePayload)) {
        $done({});
        return;
      }

      rechargeEnvelope.data.outParam = base64Encode(
        utf8Encode(
          encryptJson(
            rechargePayload,
            RECHARGE_AES_KEY,
            RECHARGE_AES_KEY
          )
        )
      );
      $done({ body: JSON.stringify(rechargeEnvelope) });
      return;
    }

    if (isH5Request) {
      var messageEnvelope = JSON.parse(responseBody);
      if (!messageEnvelope || typeof messageEnvelope.body !== "string") {
        $done({});
        return;
      }

      var messagePayload = decryptJson(
        messageEnvelope.body,
        H5_AES_KEY,
        H5_AES_IV
      );
      var h5Changed = isH5ServicePageRequest
        ? filterServicePages(messagePayload)
        : isFamilyCubeRequest
          ? filterFamilyCube(messagePayload)
          : /\/DH\/myCardVoucher\/getBannerList(?:\?|$)/i.test(url)
            ? filterCouponRecommendations(messagePayload)
            : /\/DA\/commonBoard\/getCommonBoard(?:\?|$)/i.test(url)
              ? filterRechargeCommonBoard(messagePayload)
              : filterMessageRecommendations(messagePayload);
      if (!h5Changed) {
        $done({});
        return;
      }

      messageEnvelope.body = encryptJson(
        messagePayload,
        H5_AES_KEY,
        H5_AES_IV
      );
      var messageBody = JSON.stringify(messageEnvelope);
      $done(signedResult(messageBody));
      return;
    }

    var declaredLength = parseInt(getHeader($response.headers, "content-length"), 10);
    if (declaredLength > 0 && declaredLength < responseBody.length) {
      responseBody = responseBody.slice(0, declaredLength);
    }

    var payload = decryptJson(responseBody, AES_KEY, AES_IV);
    var changed = false;

    if (/\/DN\/init\/startInit(?:\?|$)/i.test(url)) {
      changed = filterStartInit(payload);
    } else if (/\/DN\/homePage\/getTopAreaList(?:\?|$)/i.test(url)) {
      changed = filterHomePage(payload);
    } else if (/\/DN\/careVersion\/getHomeList(?:\?|$)/i.test(url)) {
      changed = filterCareHome(payload);
    } else if (isOpenVipAssetRequest) {
      changed = filterOpenVipAssets(payload);
    } else if (isMyPageRequest) {
      changed = filterMyPage(payload);
    } else if (isPointConfigRequest) {
      changed = filterPointConfig(payload);
    } else if (/\/DN\/multipleInterfaces\/aggregationData(?:\?|$)/i.test(url)) {
      changed = filterAggregationData(payload);
    } else if (isNavigationRequest || isBottomNavigationRequest) {
      changed = filterNavigation(payload);
    } else if (/\/DN\/searchWord\/getSearchWordInfo(?:\?|$)/i.test(url)) {
      changed = filterSearchWords(payload);
    } else if (/\/DA\/baseServiceFunction\/getAdverList(?:\?|$)/i.test(url)) {
      changed = filterServicePages(payload);
    }

    if (!changed) {
      $done({});
      return;
    }

    $done(signedResult(encryptJson(payload, AES_KEY, AES_IV)));
  } catch (error) {
    console.log("[CMCC] " + url + " -> " + error);
    $done({});
  }
})();