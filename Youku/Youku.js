// 更新日期：2026-12-24 22:59:00

const url = $request.url;
let body = $response.body;

if (!body) {
  $done({});
}

try {
  let obj = JSON.parse(body);

  // 1. 去青年模式云控弹窗配置 (youku_child)
  if (url.includes("nsd23a4e6c39b64ea5ae0a73172da73e07.json")) {
    if (obj.content) {
      if (obj.content.guide_pop) {
        try {
          let pop = JSON.parse(obj.content.guide_pop);
          pop.enable = false;
          pop.enqueue = false;
          pop.forcePopRespectingPriority = false;
          obj.content.guide_pop = JSON.stringify(pop);
        } catch (e) {}
      }
      obj.content.showEntrance = "false";
    }
  }

  // 2. 去青年模式服务端提示
  else if (url.includes("mtop.youku.huluwa.user.youthmode.servermsg")) {
    if (obj.data && obj.data.result) {
      obj.data.result.status = 0;
      delete obj.data.result.popInfo;
      delete obj.data.result.dialog;
    }
  }

  // 3. 屏蔽主页下拉信息流卡片
  else if (url.includes("mtop.youku.columbus.home.feed")) {
    if (obj.data) {
      if (Array.isArray(obj.data.nodes)) {
        obj.data.nodes = [];
      }
      if (obj.data.data && Array.isArray(obj.data.data.nodes)) {
        obj.data.data.nodes = [];
      }
      if (obj.data.global) {
        obj.data.global.hasMore = false;
      }
      obj.data.hasMore = false;
    }
  }

  // 4. 仅去除首页视频封面动效与滑动自动预览播放
  else if (url.includes("mtop.youku.columbus.home.query")) {
    const cleanCoverMotion = (node) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) {
        for (let i = 0; i < node.length; i++) {
          cleanCoverMotion(node[i]);
        }
        return;
      }

      // 删除封面动图字段
      if (node.gifImg) delete node.gifImg;
      if (node.dynamicImg) delete node.dynamicImg;
      if (typeof node.img === "string" && /\.gif(\?|$)/i.test(node.img)) {
        node.img = node.img.replace(/\.webp\.gif/i, ".webp").replace(/\.gif/i, ".jpg");
      }

      // 关闭封面滑动自动播放
      if (node.extend && typeof node.extend === "object") {
        if ("scrollAutoPlay" in node.extend) node.extend.scrollAutoPlay = false;
        if ("mobileScrollAutoPlay" in node.extend) node.extend.mobileScrollAutoPlay = false;
        if ("enableScrollAutoPlayInResponsiveLayout" in node.extend) {
          node.extend.enableScrollAutoPlayInResponsiveLayout = false;
        }
      }

      for (const key in node) {
        if (Object.prototype.hasOwnProperty.call(node, key)) {
          cleanCoverMotion(node[key]);
        }
      }
    };

    if (obj.data) {
      cleanCoverMotion(obj.data);
    }
  }

  // 5. 去除播放页运营弹窗配置
  else if (url.includes("mtop.youku.xspace.play.position.preload.query")) {
    if (obj.data && obj.data.modelData) {
      obj.data.modelData = {};
    }
  }

  // 6. 去除搜索框热词推荐
  else if (url.includes("mtop.relationrecommend.wirelessrecommend.recommend")) {
    if (obj.data && Array.isArray(obj.data.result)) {
      obj.data.result = [];
    }
  }

  // 7. 去除播放页广告字段
  else if (url.includes("mtop.youku.play.ups.appinfo.get")) {
    if (obj.data && obj.data.data) {
      if (obj.data.data.ad) delete obj.data.data.ad;
      if (obj.data.data.ad_meta) obj.data.data.ad_meta = [];
    }
  }

  $done({ body: JSON.stringify(obj) });
} catch (e) {
  $done({});
}