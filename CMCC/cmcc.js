// 更新日期：2027-01-02 19:38:00
(function () {
  "use strict";

  if (typeof $request !== "object" || !$request.url) {
    $done({});
    return;
  }

  var url = String($request.url);

  if (typeof $response !== "object") {
    var mockBody = /\/coc3\/coc3-recommend\/linxi\/bottomTextV2(?:\?|$)/i.test(url)
      ? { code: "200", msg: "操作成功", data: { bottomWords: [] }, success: true }
      : /\/psiesearchsdkserver\/search\/(?:homePage\/(?:searchIndex|mobilePreferenceInfo|hotSearch)|appsvc\/getSatisfactionSurveyUrl)(?:\?|$)/i.test(url)
        ? { code: "000000", msg: "操作成功", info: null, data: null, extData: null }
        : null;
    $done(
      mockBody
        ? {
            response: {
              status: 200,
              headers: { "Content-Type": "application/json; charset=utf-8" },
              body: JSON.stringify(mockBody)
            }
          }
        : {}
    );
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
      $argument.split("&").forEach(function (pair) {
        var idx = pair.indexOf("=");
        if (idx > 0) {
          parsed[decodeURIComponent(pair.slice(0, idx))] = decodeURIComponent(pair.slice(idx + 1));
        }
      });
    }
    return parsed;
  })();

  function enabled(name) {
    var value = Object.prototype.hasOwnProperty.call(ARGUMENTS, name) ? ARGUMENTS[name] : true;
    return value === true || value === "true" || value === 1 || value === "1";
  }

  var responseBody = $response.body;

  function clearKeys(obj, keys) {
    if (!obj || typeof obj !== "object") return false;
    var changed = false;
    for (var i = 0; i < keys.length; i += 1) {
      var k = keys[i];
      if (Object.prototype.hasOwnProperty.call(obj, k) && obj[k] !== "") {
        obj[k] = "";
        changed = true;
      }
    }
    return changed;
  }

  function resetZeroFlag(obj, key) {
    if (!obj || !Object.prototype.hasOwnProperty.call(obj, key)) return false;
    var val = obj[key];
    if (val === true) {
      obj[key] = false;
      return true;
    }
    if (val === 1 || val === "1") {
      obj[key] = typeof val === "number" ? 0 : "0";
      return true;
    }
    return false;
  }

  function clearMallFloatFlags(obj) {
    var changed = false;
    if (!obj || typeof obj !== "object") return false;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i += 1) {
        if (clearMallFloatFlags(obj[i])) changed = true;
      }
      return changed;
    }
    if (resetZeroFlag(obj, "floatImgShow")) changed = true;
    if (clearKeys(obj, ["floatImg", "floatImgUrl"])) changed = true;
    if (Array.isArray(obj.goodsList) && clearMallFloatFlags(obj.goodsList)) changed = true;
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
      var meta = modId + " " + (titleMatch ? titleMatch[1] : "");

      if (
        /PageViewTaks|PageViewTask/i.test(modId) ||
        modId === "Rights-DigialLifeModelComp02" ||
        /精选品牌|生态会员横排图/.test(meta)
      ) {
        changed = true;
        return null;
      }

      var isSearch = modId === "Rights-IBuySearchEntryComp";
      var isUsValue = modId === "Rights-IntelUsValueComp";
      var isFeeds = modId === "Rights-IntelDynaFeedsComp";

      if (
        !isSearch &&
        !isUsValue &&
        !isFeeds &&
        (
          /Popup|Dialog|Modal|PopWindow|弹窗|Float|Suspension|Pendant|Floating|悬浮|挂件|lingxi|assistant|largemodel|灵犀|Seckill|Lottery|秒杀|抽爆品|抽奖/i.test(meta) ||
          /largemodel\/h5new\/assistant|isHalfScreen=1|爆品秒杀|抽爆品/i.test(specStr)
        )
      ) {
        changed = true;
        return null;
      }

      var needFloat = /"floatImgShow"\s*:\s*(?:"1"|1|true)/.test(specStr);
      if (!inst || !specStr || (!isSearch && !isUsValue && !isFeeds && !needFloat)) return item;

      var spec;
      try {
        spec = JSON.parse(specStr);
      } catch (e) {
        return item;
      }
      if (!spec || typeof spec !== "object") return item;

      var specChanged = false;

      if (isSearch) {
        if (clearKeys(spec, ["lingxiBg", "lingxiUrl", "searchShadedWords"])) specChanged = true;
        if (typeof spec.searchBaseText === "string" && spec.searchBaseText !== "" && spec.searchBaseText !== "搜索") {
          spec.searchBaseText = "搜索";
          specChanged = true;
        }
        if (Array.isArray(spec.goodsList) && spec.goodsList.length > 0) {
          spec.goodsList = [];
          specChanged = true;
        }
      }

      if (isUsValue) {
        if (spec.noticeBar !== undefined && spec.noticeBar !== 0 && spec.noticeBar !== "0" && spec.noticeBar !== false) {
          spec.noticeBar = typeof spec.noticeBar === "string" ? "0" : 0;
          specChanged = true;
        }
        if (clearKeys(spec, ["noticeContent", "noticeLink"])) specChanged = true;
      }

      if (isFeeds && Array.isArray(spec.goodsList)) {
        var feedsBefore = spec.goodsList.length;
        spec.goodsList = spec.goodsList.filter(function (card) {
          if (!card || typeof card !== "object") return true;
          var showType = String(card.showType);
          if (showType === "3" || showType === "5") return false;
          var cf = card.childForm && typeof card.childForm === "object" ? card.childForm : null;
          var titles = String(card.desc || "") + " " + (cf ? String(cf.gridTitle || "") + " " + String(cf.topTitle || "") + " " + String(cf.lineTitle || "") : "");
          return !/商家服务入口|精品热销|爆品热销|赢话费券/.test(titles) && JSON.stringify(card).indexOf("赢话费券") < 0;
        });
        if (spec.goodsList.length !== feedsBefore) specChanged = true;
      }

      if (needFloat && clearMallFloatFlags(spec)) specChanged = true;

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
        if (nextGroup.length > 0) nextList.push(nextGroup);
        else changed = true;
      } else {
        var single = processItem(group);
        if (single !== null) nextList.push(single);
      }
    }

    if (changed) layout.instanceList = nextList;
    return changed;
  }

  var isPayPopup = /\/i\/v1\/pay\/popWindowQry\//i.test(url);
  var isCloudAd = /\/AdInfoFilter\/getAdInfos(?:\?|$)/i.test(url);
  var isMallLayout = /^https:\/\/res\.coc\.10086\.cn\/res\/cdn\/coc1\/fixedPath\/production\.rightsmarket-h5-canvas\.online\.layout\.[^?]+\.json(?:\?|$)/i.test(url);

  if (isPayPopup || isCloudAd || isMallLayout) {
    try {
      var plainData = JSON.parse(responseBody);
      if (!plainData || typeof plainData !== "object") {
        $done({});
        return;
      }
      var plainChanged = false;
      if (isPayPopup && plainData.data !== null && plainData.data !== undefined) {
        plainData.data = null;
        plainChanged = true;
      } else if (isCloudAd && Array.isArray(plainData.body) && plainData.body.length > 0) {
        plainData.body = [];
        plainChanged = true;
      } else if (isMallLayout) {
        plainChanged = filterMallLayout(plainData);
      }
      $done(plainChanged ? { body: JSON.stringify(plainData) } : {});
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

  var isRechargeRequest = /\/i\/v1\/cust\/(?:aiMainQry|iopBatchQry)\//i.test(url);
  var isH5ServicePage = /^https:\/\/h\.app\.coc\.10086\.cn\/biz-orange\/DA\/baseServiceFunction\/getAdverList(?:\?|$)/i.test(url);
  var isFamilyCube = /\/DH\/MyPage\/getFamilyCube(?:\?|$)/i.test(url);
  var isH5Request =
    isH5ServicePage ||
    isFamilyCube ||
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
    var padding = text.charCodeAt(length - 1) === 61 ? (text.charCodeAt(length - 2) === 61 ? 2 : 1) : 0;
    var bytes = new Uint8Array((length >>> 2) * 3 - padding);
    var output = 0;
    for (var i = 0; i < length; i += 4) {
      var c0 = BASE64_DECODE[text.charCodeAt(i)];
      var c1 = BASE64_DECODE[text.charCodeAt(i + 1)];
      var code2 = text.charCodeAt(i + 2);
      var code3 = text.charCodeAt(i + 3);
      var c2 = code2 === 61 ? 0 : BASE64_DECODE[code2];
      var c3 = code3 === 61 ? 0 : BASE64_DECODE[code3];
      if (c0 === undefined || c1 === undefined || c2 === undefined || c3 === undefined) throw new Error("base64");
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
        b = (b + leftRotate((a + (f >>> 0) + constants[i] + words[g]) >>> 0, shifts[i])) >>> 0;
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
    return JSON.parse(utf8Decode(aesCbcDecrypt(base64Decode(ciphertext), utf8Encode(keyText), utf8Encode(ivText))));
  }

  function encryptJson(payload, keyText, ivText) {
    return base64Encode(aesCbcEncrypt(utf8Encode(JSON.stringify(payload)), utf8Encode(keyText), utf8Encode(ivText)));
  }

  function signedResult(body) {
    var nonce = getHeader($request.headers, "x-nonce");
    if ((nonce === undefined || nonce === null || nonce === "") && getHeader($response.headers, "r-token") !== undefined) {
      throw new Error("nonce");
    }
    var headers = {};
    var originalHeaders = $response.headers || {};
    for (var name in originalHeaders) {
      if (Object.prototype.hasOwnProperty.call(originalHeaders, name)) headers[name] = originalHeaders[name];
    }
    if (nonce !== undefined && nonce !== null && nonce !== "") {
      setHeader(headers, "r-token", md5(String(nonce) + "+" + body));
    }
    deleteHeader(headers, "content-length");
    return { body: body, headers: headers };
  }

  function clearMarks(obj, onlyOpenVip) {
    var changed = false;
    if (!obj || typeof obj !== "object") return false;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i += 1) {
        if (clearMarks(obj[i], onlyOpenVip)) changed = true;
      }
      return changed;
    }
    var hitOpenVip = false;
    for (var key in obj) {
      if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
      var val = obj[key];
      if (val && typeof val === "object") {
        if (clearMarks(val, onlyOpenVip)) changed = true;
        continue;
      }
      if (onlyOpenVip) {
        if (typeof val === "string" && !/url|link|href|action/i.test(key)) {
          var t = val.trim();
          if (t === "开通会员" || (/corner|badge|mark|tag|label|tip|bubble|sub|btn/i.test(key) && t.indexOf("开通会员") >= 0)) {
            obj[key] = "";
            hitOpenVip = true;
            changed = true;
          }
        }
      } else if (
        /corner|badge|redDot|redPoint|dotShow|showDot|isRed|showRed|bubbleShow|markText|tagText|labelText|tipText|subscript|pointShow|pointFlag/i.test(key) &&
        !/radius|color|size|width|height|style/i.test(key)
      ) {
        if (resetZeroFlag(obj, key)) {
          changed = true;
        } else if (typeof val === "string" && val !== "" && val !== "0") {
          obj[key] = "";
          changed = true;
        }
      } else if (typeof val === "string" && !/url|link|href|action|id|code|type/i.test(key)) {
        var trimmed = val.trim();
        if (
          trimmed === "4张网" ||
          trimmed.toLowerCase() === "hot" ||
          trimmed === "开通会员" ||
          trimmed === "去查看" ||
          (trimmed === "充值" && /corner|badge|tag|mark|label|tip|bubble|sub|icon|red|dot|point/i.test(key))
        ) {
          obj[key] = "";
          changed = true;
        }
      }
    }
    if (onlyOpenVip && hitOpenVip) {
      for (var fk in obj) {
        if (
          Object.prototype.hasOwnProperty.call(obj, fk) &&
          /(?:corner|badge|mark|tag|bubble|tip).*(?:show|flag|visible|status)|(?:show|is|has).*(?:corner|badge|mark|tag|bubble|tip)|^cornerIsShow$|^vCornerMarkShow$/i.test(fk) &&
          resetZeroFlag(obj, fk)
        ) {
          changed = true;
        }
      }
    }
    return changed;
  }

  function isWaterfallArea(area) {
    if (!area) return false;
    if (String(area.waterfall) === "1") return true;
    if (Array.isArray(area.additionInfo)) {
      for (var i = 0; i < area.additionInfo.length; i += 1) {
        var item = area.additionInfo[i];
        if (String(item && item.name).toLowerCase() === "waterfall" && String(item && item.value) === "1") return true;
      }
    }
    return !!(area.additionInfoMap && String(area.additionInfoMap.waterfall) === "1");
  }

  function isKeepHomeIcon(adver) {
    if (!adver || typeof adver !== "object") return false;
    for (var prop in adver) {
      if (!Object.prototype.hasOwnProperty.call(adver, prop) || /url|link|href|action|img|pic|icon|id|code|type/i.test(prop)) continue;
      var val = adver[prop];
      if (typeof val !== "string" || !val) continue;
      if (val.indexOf("宽带") >= 0) return true;
      for (var i = 0; i < HOME_KEEP_ICONS.length; i += 1) {
        if (val.indexOf(HOME_KEEP_ICONS[i]) >= 0) return true;
      }
    }
    return false;
  }

  function filterHomePage(payload) {
    var body = payload && payload.rspBody;
    if (!body || !Array.isArray(body.areaList)) return false;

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
      return !removedAreas[String(area && area.areaId)] && !isWaterfallArea(area);
    });
    var changed = body.areaList.length !== before;
    var pageNo = Number(body.lastPageNo);

    if ((pageNo === 1 || (body.areaList.length === 0 && pageNo > 1)) && body.lastPage !== true) {
      body.lastPage = true;
      changed = true;
    }

    var topSwitchByTabId = {
      "1": "HideTopFamily",
      "2": "HideTopAge",
      "3": "HideTopPhone",
      "4": "HideTopNearby",
      "5": "HideTopAI"
    };

    body.areaList.forEach(function (area) {
      var areaId = String(area && area.areaId);
      if (!Array.isArray(area.moduleList)) return;

      if (areaId === "20250829002") {
        var modLen = area.moduleList.length;
        area.moduleList = area.moduleList.filter(function (m) { return String(m && m.moduleId) !== "XBYYW01"; });
        if (area.moduleList.length !== modLen) changed = true;

        area.moduleList.forEach(function (m) {
          if (String(m && m.moduleId) !== "XBTB01" || !Array.isArray(m.codeTableList)) return;
          var tabLen = m.codeTableList.length;
          m.codeTableList = m.codeTableList.filter(function (tab) {
            var tabId = String(tab && tab.tabId);
            if (tabId === "6") return false;
            var sw = topSwitchByTabId[tabId];
            return !sw || !enabled(sw);
          });
          if (m.codeTableList.length !== tabLen) changed = true;
        });
      }

      if (areaId === "20250829004") {
        area.moduleList.forEach(function (m) {
          if (String(m && m.moduleId) !== "XBAN01" || !Array.isArray(m.adverList)) return;
          var adLen = m.adverList.length;
          m.adverList = m.adverList.filter(function (ad) { return JSON.stringify(ad).indexOf("签到") < 0; });
          if (m.adverList.length !== adLen) changed = true;
        });
      }

      area.moduleList.forEach(function (m) {
        if (!Array.isArray(m && m.adverList)) return;
        var isIconBar = (areaId === "20250829008" && String(m.moduleId) === "XBZB01");
        if (!isIconBar && m.adverList.length >= 10) {
          var s = JSON.stringify(m.adverList);
          isIconBar = s.indexOf("选靓号") >= 0 && s.indexOf("服务大厅") >= 0;
        }
        if (isIconBar) {
          var iconLen = m.adverList.length;
          m.adverList = m.adverList.filter(isKeepHomeIcon);
          if (m.adverList.length !== iconLen) changed = true;
          if (clearMarks(m.adverList, false)) changed = true;
        }
      });
    });

    if (clearMarks(body, true)) changed = true;
    return changed;
  }

  function filterCareHome(payload) {
    var body = payload && payload.rspBody;
    if (!body || typeof body !== "object") return false;
    var changed = false;
    var blockRe = /银发学堂|娱乐专区|爱家健康|生活交费|生活缴费|和美乡途|签到有礼|我的卡券|积分商城/;

    function pruneCare(node) {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) {
        for (var i = node.length - 1; i >= 0; i -= 1) {
          var item = node[i];
          if (!item || typeof item !== "object") continue;
          var str = JSON.stringify(item);
          if (!blockRe.test(str)) continue;
          if (str.indexOf("已订业务") >= 0 || str.indexOf("交费历史") >= 0) {
            pruneCare(item);
          } else {
            node.splice(i, 1);
            changed = true;
          }
        }
        return;
      }
      for (var k in node) {
        if (!Object.prototype.hasOwnProperty.call(node, k)) continue;
        var val = node[k];
        if (val && typeof val === "object") {
          pruneCare(val);
          if (k === "areaList" && Array.isArray(val)) {
            var before = val.length;
            node[k] = val.filter(function (a) { return !Array.isArray(a && a.moduleList) || a.moduleList.length > 0; });
            if (node[k].length !== before) changed = true;
          }
        }
      }
    }

    pruneCare(body);
    if (clearMarks(body, false)) changed = true;
    return changed;
  }

  function shouldHideTopTab(tab) {
    var channelId = String(tab && tab.channelId || "");
    if (channelId === "P00000063396") return enabled("HideTopFamily");
    if (channelId === "P00000063397") return enabled("HideTopAge");
    if (channelId === "P00000090722") return enabled("HideTopPhone");
    if (channelId === "P00000090723") return enabled("HideTopNearby");
    return channelId === "P00000091556";
  }

  function cleanBottomNavigation(config) {
    if (!config || !Array.isArray(config.navigationList)) return false;
    var changed = false;
    var nextList = [];
    var bubbleKeys = ["bubble", "bubbleText1", "bubbleText2", "bubbleText3", "bubbleText4", "bubbleText5"];

    config.navigationList.forEach(function (tab) {
      if (String(tab && tab.iconType) === "7") {
        changed = true;
        return;
      }
      if (tab && typeof tab === "object") {
        for (var p in tab) {
          if (Object.prototype.hasOwnProperty.call(tab, p) && typeof tab[p] === "string") {
            if ((/name|title|text|label/i.test(p) && tab[p].indexOf("通信") >= 0) || tab[p].trim() === "通信") {
              changed = true;
              return;
            }
          }
        }
        if (resetZeroFlag(tab, "lingxiFlag")) changed = true;
        if (resetZeroFlag(tab, "bubbleShow")) changed = true;
        for (var i = 0; i < bubbleKeys.length; i += 1) {
          var bk = bubbleKeys[i];
          if (Object.prototype.hasOwnProperty.call(tab, bk) && tab[bk] !== "" && tab[bk] !== null) {
            tab[bk] = "";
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
            if (resetZeroFlag(tab, prop)) {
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
      body.labelList.topTabList = topTabs.filter(function (tab) { return !shouldHideTopTab(tab); });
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

  function isMyServiceBlock(str) {
    return str.indexOf("我的服务") >= 0 && (str.indexOf("服务大厅") >= 0 || str.indexOf("余量查询") >= 0);
  }

  function isVideoEquityContainer(str) {
    return !!(
      str &&
      !isMyServiceBlock(str) &&
      (
        /我的视频权益|视频权益|进入视频专区|miguvideo|aikan|mgsuggest|videoRights|videoEquity/i.test(str) ||
        (str.indexOf("cube") >= 0 && str.indexOf("视频") >= 0)
      )
    );
  }

  function removeVideoEquityContainers(obj) {
    var changed = false;
    if (!obj || typeof obj !== "object") return false;
    if (Array.isArray(obj)) {
      for (var i = obj.length - 1; i >= 0; i -= 1) {
        var item = obj[i];
        if (!item || typeof item !== "object") continue;
        if (isVideoEquityContainer(JSON.stringify(item))) {
          obj.splice(i, 1);
          changed = true;
        } else if (removeVideoEquityContainers(item)) {
          changed = true;
        }
      }
      return changed;
    }
    for (var key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key) && obj[key] && typeof obj[key] === "object") {
        if (removeVideoEquityContainers(obj[key])) changed = true;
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
      if (Object.prototype.hasOwnProperty.call(body, key) && Array.isArray(body[key])) {
        hasArray = true;
        if (body[key].length > 0) {
          body[key] = [];
          changed = true;
        }
      }
    }
    if (clearMarks(body, false)) changed = true;
    if (!hasArray && !changed && Object.keys(body).length > 0) {
      payload.rspBody = {};
      changed = true;
    }
    return changed;
  }

  function filterMyPage(payload) {
    var body = payload && payload.rspBody;
    if (!body || typeof body !== "object") return false;

    var hideRing = enabled("HideMineRing");
    var changed = false;

    for (var key in body) {
      if (!Object.prototype.hasOwnProperty.call(body, key) || key === "areaList") continue;
      if (body[key] && typeof body[key] === "object" && JSON.stringify(body[key]).indexOf("满意吗") >= 0) {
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
      if (!str || isMyServiceBlock(str)) return false;
      if (str.indexOf("我的彩铃") >= 0) return hideRing;
      return !!(
        /每日福利专区|我的集团|我的商城|咪咕爱看|通话新体验|满意吗/.test(str) ||
        isVideoEquityContainer(str) ||
        removedAreas[areaId]
      );
    }

    var before = body.areaList.length;
    body.areaList = body.areaList.filter(function (area) {
      return !shouldRemoveBlock(String(area && area.areaId), area ? JSON.stringify(area) : "");
    });
    if (body.areaList.length !== before) changed = true;

    body.areaList.forEach(function (area) {
      if (!Array.isArray(area && area.moduleList)) return;
      var modBefore = area.moduleList.length;
      area.moduleList = area.moduleList.filter(function (m) {
        return !shouldRemoveBlock("", m ? JSON.stringify(m) : "");
      });
      if (area.moduleList.length !== modBefore) changed = true;
    });

    var afterEmpty = body.areaList.length;
    body.areaList = body.areaList.filter(function (area) {
      return !Array.isArray(area && area.moduleList) || area.moduleList.length > 0;
    });
    if (body.areaList.length !== afterEmpty) changed = true;

    if (clearMarks(body.areaList, false)) changed = true;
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
    var clearWaterfall = !!(body.waterfall && waterfallFloors[String(body.waterfall.floorCode)]);
    if (!clearWaterfall) {
      for (var i = 0; i < body.areaList.length; i += 1) {
        if (waterfallAreas[String(body.areaList[i] && body.areaList[i].areaId)]) {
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
    body.areaList = body.areaList.filter(function (area) { return !removedAreas[String(area && area.areaId)]; });
    var changed = body.areaList.length !== before;

    if (clearWaterfall && body.waterfall !== null && body.waterfall !== undefined) {
      body.waterfall = null;
      changed = true;
    }

    body.areaList.forEach(function (area) {
      if (!Array.isArray(area && area.moduleList)) return;
      var areaId = String(area.areaId);

      if (isRemainingPage && areaId === "20230510013") {
        area.moduleList.forEach(function (m) {
          if (!Array.isArray(m && m.adverList)) return;
          var len = m.adverList.length;
          m.adverList = m.adverList.filter(function (ad) {
            var id = String(ad && ad.markId);
            return id !== "1392480007" && id !== "1392480008" && id !== "1065770457";
          });
          if (m.adverList.length !== len) changed = true;
        });
      }

      if (areaId === "20230515002") {
        area.moduleList.forEach(function (m) {
          if (!Array.isArray(m && m.adverList)) return;
          var len = m.adverList.length;
          m.adverList = m.adverList.filter(function (ad) {
            return String(ad && ad.markId) !== "1066197397" && String(ad && ad.vSubject2) !== "领取本月红包";
          });
          if (m.adverList.length !== len) changed = true;
        });
      }

      if (areaId === "20230515008") {
        var modLen = area.moduleList.length;
        area.moduleList.forEach(function (m) {
          if (!Array.isArray(m && m.adverList)) return;
          var len = m.adverList.length;
          m.adverList = m.adverList.filter(function (ad) { return String(ad && ad.markId) !== "1535899052"; });
          if (m.adverList.length !== len) changed = true;
        });
        area.moduleList = area.moduleList.filter(function (m) {
          return String(m && m.moduleId) !== "market-banner-1-001" && (!Array.isArray(m && m.adverList) || m.adverList.length > 0);
        });
        if (area.moduleList.length !== modLen) changed = true;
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
      body[category] = body[category].filter(function (msg) {
        return String(msg && msg.messageId) !== "1541887004" && String(msg && msg.isAdvert) !== "1";
      });
      if (body[category].length !== before) changed = true;
    }
    return changed;
  }

  function filterStartInit(payload) {
    var body = payload && payload.rspBody;
    if (!body || typeof body !== "object") return false;
    var changed = clearKeys(body, ["startImgurl", "actionUrl", "marketId", "videoUrl", "videoMarketId"]);

    if (Object.prototype.hasOwnProperty.call(body, "sdkAdWaitTime") && Number(body.sdkAdWaitTime) !== 0) {
      body.sdkAdWaitTime = 0;
      changed = true;
    }

    var info = body.startImgInfo;
    if (info && typeof info === "object") {
      if (
        clearKeys(info, [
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
        ])
      ) changed = true;
      if (Object.prototype.hasOwnProperty.call(info, "isOrFrequency") && String(info.isOrFrequency) !== "0") {
        info.isOrFrequency = "0";
        changed = true;
      }
      if (String(info.showSeconds || "") !== "0") {
        info.showSeconds = "0";
        changed = true;
      }
      var el = info.elementMap;
      if (el && typeof el === "object") {
        if (clearKeys(el, ["mobileImage", "ipadImage", "vLinkUrl", "imgId", "activityName", "vSubject", "activityJumpText"])) {
          changed = true;
        }
        if (Object.prototype.hasOwnProperty.call(el, "showType") && String(el.showType) !== "0") {
          el.showType = "0";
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
      if (Object.prototype.hasOwnProperty.call(body, deleteKeys[i])) {
        delete body[deleteKeys[i]];
        changed = true;
      }
    }

    if (Array.isArray(body.popUpList)) {
      var popLen = body.popUpList.length;
      body.popUpList = body.popUpList.filter(function (item) { return String(item && item.isAdvert) !== "1"; });
      if (body.popUpList.length !== popLen) changed = true;
    }

    var provinceConfig = body.provinceCodeChanage;
    if (provinceConfig && Array.isArray(provinceConfig.areaList)) {
      provinceConfig.areaList.forEach(function (area) {
        if (!Array.isArray(area.moduleList)) return;
        area.moduleList.forEach(function (m) {
          if (!Array.isArray(m.adverList)) return;
          var before = m.adverList.length;
          m.adverList = m.adverList.filter(function (ad) { return JSON.stringify(ad).indexOf("签到") < 0; });
          if (m.adverList.length !== before) changed = true;
        });
      });
    }

    if (clearMarks(body, true)) changed = true;
    return changed;
  }

  try {
    if (isRechargeRequest) {
      var rechargeEnvelope = JSON.parse(responseBody);
      var outParam = rechargeEnvelope && rechargeEnvelope.data && rechargeEnvelope.data.outParam;
      if (typeof outParam !== "string" || !outParam) {
        $done({});
        return;
      }
      var rechargeCipher = utf8Decode(base64Decode(outParam.replace(/\s/g, ""))).replace(/\s/g, "");
      var rechargePayload = decryptJson(rechargeCipher, RECHARGE_AES_KEY, RECHARGE_AES_KEY);
      var rechargeChanged = false;
      if (/\/i\/v1\/cust\/aiMainQry\//i.test(url)) {
        if (rechargePayload && String(rechargePayload.showFlag) !== "0") {
          rechargePayload.showFlag = "0";
          rechargeChanged = true;
        }
      } else if (rechargePayload && Array.isArray(rechargePayload.specialOfferZone) && rechargePayload.specialOfferZone.length > 0) {
        rechargePayload.specialOfferZone = [];
        rechargeChanged = true;
      }
      if (!rechargeChanged) {
        $done({});
        return;
      }
      rechargeEnvelope.data.outParam = base64Encode(utf8Encode(encryptJson(rechargePayload, RECHARGE_AES_KEY, RECHARGE_AES_KEY)));
      $done({ body: JSON.stringify(rechargeEnvelope) });
      return;
    }

    if (isH5Request) {
      var h5Envelope = JSON.parse(responseBody);
      if (!h5Envelope || typeof h5Envelope.body !== "string") {
        $done({});
        return;
      }
      var h5Payload = decryptJson(h5Envelope.body, H5_AES_KEY, H5_AES_IV);
      var h5Changed = false;
      if (isH5ServicePage) {
        h5Changed = filterServicePages(h5Payload);
      } else if (isFamilyCube) {
        var cubeBody = h5Payload && h5Payload.rspBody;
        if (cubeBody && typeof cubeBody === "object") {
          h5Changed = removeVideoEquityContainers(cubeBody) || clearMarks(cubeBody, false);
        }
      } else if (/\/DH\/myCardVoucher\/getBannerList(?:\?|$)/i.test(url)) {
        if (h5Payload && h5Payload.rspBody && Array.isArray(h5Payload.rspBody.adverList) && h5Payload.rspBody.adverList.length > 0) {
          h5Payload.rspBody.adverList = [];
          h5Changed = true;
        }
      } else if (/\/DA\/commonBoard\/getCommonBoard(?:\?|$)/i.test(url)) {
        var cbList = h5Payload && h5Payload.rspBody && h5Payload.rspBody.commonBoardDbList;
        if (Array.isArray(cbList)) {
          var cbBefore = cbList.length;
          h5Payload.rspBody.commonBoardDbList = cbList.filter(function (item) { return String(item && item.advLocation) !== "1"; });
          h5Changed = h5Payload.rspBody.commonBoardDbList.length !== cbBefore;
        }
      } else {
        h5Changed = filterMessageRecommendations(h5Payload);
      }
      if (!h5Changed) {
        $done({});
        return;
      }
      h5Envelope.body = encryptJson(h5Payload, H5_AES_KEY, H5_AES_IV);
      $done(signedResult(JSON.stringify(h5Envelope)));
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
    } else if (/\/(?:SHS\/meterAssets\/query|v1\/SHE\/unused\/query)(?:\?|$)/i.test(url)) {
      changed = !!(payload && payload.rspBody && clearMarks(payload.rspBody, true));
    } else if (/\/DN\/myPageNew\/getMyPageNew(?:\?|$)/i.test(url)) {
      changed = filterMyPage(payload);
    } else if (/\/SHS\/codeTable\/getPointConfiqUration(?:\?|$)/i.test(url)) {
      changed = filterPointConfig(payload);
    } else if (/\/DN\/multipleInterfaces\/aggregationData(?:\?|$)/i.test(url)) {
      changed = filterAggregationData(payload);
    } else if (/\/DN\/(?:init\/getNavigation|bottomNavigationService\/getNavigationInfo)(?:\?|$)/i.test(url)) {
      changed = filterNavigation(payload);
    } else if (/\/DN\/searchWord\/getSearchWordInfo(?:\?|$)/i.test(url)) {
      if (payload && payload.rspBody && Array.isArray(payload.rspBody.searchWordList) && payload.rspBody.searchWordList.length > 0) {
        payload.rspBody.searchWordList = [];
        changed = true;
      }
    } else if (/\/DA\/baseServiceFunction\/getAdverList(?:\?|$)/i.test(url)) {
      changed = filterServicePages(payload);
    }

    $done(changed ? signedResult(encryptJson(payload, AES_KEY, AES_IV)) : {});
  } catch (error) {
    console.log("[CMCC] " + url + " -> " + error);
    $done({});
  }
})();