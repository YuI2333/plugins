// 更新日期：2026-12-30 09:15:00

const url = $request.url;
const body = $response.body;

if (!body) {
  $done({});
} else {
  try {
    const obj = JSON.parse(body);
    const data = obj?.data;

    if (data) {
      if (url.includes("/gw/mtop.taobao.idlehome.home.nextfresh")) {
        delete data.widgetReturnDO;
        delete data.bannerReturnDO;
        data.homeTopList = [];

        if (Array.isArray(data.sections)) {
          const excludeNames = new Set([
            "fish_home_yunying_card_d3",
            "idlefish_seafood_market",
            "fish_home_chat_room"
          ]);
          data.sections = data.sections.filter(section => {
            const sData = section?.data;
            const tName = section?.template?.name;
            return (
              sData &&
              sData.bizType !== "AD" &&
              sData.bizType !== "homepage" &&
              sData.cardTypeValue === "Item" &&
              !excludeNames.has(tName)
            );
          });
        }
      } else if (url.includes("/gw/mtop.taobao.idle.local.home")) {
        if (Array.isArray(data.sections)) {
          data.sections = data.sections.filter(section => section?.data?.bizType !== "AD");
        }
      } else if (url.includes("/mtop.idle.user.page.my.adapter")) {
        // "0"会员等级+我的收藏; "1"我的交易; "2"闲鱼回收; "3"工具栏目; "4"底部大图标菜单
        if (Array.isArray(data.container?.sections)) {
          const keepIndex = new Set(["0", "1", "3"]);
          const keepToolIds = [5, 39, 6, 30, 2];

          data.container.sections = data.container.sections.filter(section => {
            if (!keepIndex.has(section?.index)) return false;

            if (section.index === "1") {
              if (section.item?.top?.exContent?.subTitle !== undefined) {
                delete section.item.top.exContent.subTitle;
              }
            } else if (section.index === "3") {
              if (Array.isArray(section.item?.tool?.exContent?.tools)) {
                const allTools = section.item.tool.exContent.tools.flat();
                const toolMap = new Map(allTools.map(t => [Number(t?.exContent?.id), t]));
                const customTools = keepToolIds.map(id => toolMap.get(id)).filter(Boolean);
                if (customTools.length > 0) {
                  section.item.tool.exContent.tools = [customTools];
                }
              }
            }
            return true;
          });
        }
        data.ability = [];
      } else if (url.includes("/mtop.taobao.idlehome.home.circle.list")) {
        if (Array.isArray(data.circleList)) {
          data.circleList = data.circleList.filter(c => c?.circleId === "1" || c?.circleId === "2");
        }

        const cleanHeadList = list => {
          const filtered = list.filter(c => c?.bizCode === "main" || c?.bizCode === "recycle");
          const target = filtered.find(item => item?.bizCode === "recycle");
          if (target) {
            target.showInfo = target.showInfo || {};
            target.showInfo.rightTagImage = {};
          }
          return filtered;
        };

        if (Array.isArray(data.next?.headList)) {
          data.next.headList = cleanHeadList(data.next.headList);
        }
        if (Array.isArray(data.headList) && data.headList.length > 0) {
          data.headList = cleanHeadList(data.headList);
        }
      } else if (url.includes("/gw/mtop.taobao.idlemtopsearch.search")) {
        if (Array.isArray(data.resultList)) {
          const excludeNames = new Set([
            "idlefish_search_card_category_select",
            "idlefish_search_spu_market_publish"
          ]);
          data.resultList = data.resultList.filter(el => {
            const isAd = el?.data?.item?.main?.exContent?.isAliMaMaAD;
            if (isAd === true || isAd === "true") return false;
            return !excludeNames.has(el?.data?.template?.name);
          });
        }
        if (data.resultPrefixBar) delete data.resultPrefixBar;
        if (data.topList) data.topList = [];
      } else if (url.includes("/mtop.taobao.idle.local.nearby.itemdetail.enter")) {
        data.targetUrl = "";
        if (data.trackParams) data.trackParams.itemIds = "";
        data.nearbyItemInfoList = [];
        data.name = "";
        data.desc = "";
        data.poiName = "";
      } else if (url.includes("/mtop.taobao.idle.local.flow.plat.section")) {
        if (Array.isArray(data.data?.components)) {
          const excludeKeys = new Set(["fish_home_activity_enter_cardV1"]);
          data.data.components = data.data.components.filter(item => !excludeKeys.has(item?.key));
        }
      } else if (url.includes("idlemessage.session.sync") || obj?.api?.includes("session.sync")) {
        if (Array.isArray(data.sessions)) {
          const fixedSystemTypes = new Set(["3", "6"]);
          const blockUserIds = new Set(["100", "200", "1500"]);

          data.sessions = data.sessions.filter(item => {
            const s = item?.session;
            if (!s) return false;

            const sType = String(s.sessionType ?? "");
            if (fixedSystemTypes.has(sType)) {
              item.message = item.message || {};
              item.message.summary = item.message.summary || {};

              const sum = item.message.summary;
              const oldVer = parseInt(sum.version, 10);

              sum.unread = "0";
              sum.summary = "还没有新通知~";
              if ("redReminder" in sum) sum.redReminder = "";
              sum.version = String(Number.isNaN(oldVer) ? 99999 : oldVer + 10000);
              return true;
            }

            const uType = String(s?.userInfo?.type ?? "");
            const oType = String(s?.ownerInfo?.type ?? "");
            const uId = String(s?.userInfo?.userId ?? "");
            const oId = String(s?.ownerInfo?.userId ?? "");
            const tId = String(s?.targetId ?? "");

            return (
              sType === "1" &&
              uType !== "10" &&
              oType !== "10" &&
              !blockUserIds.has(uId) &&
              !blockUserIds.has(oId) &&
              !blockUserIds.has(tId)
            );
          });
        }
      } else if (url.includes("idlemessage.message.sync") || obj?.api?.includes("message.sync")) {
        const adKeywords = /副业|闲鱼币|能量|优推抵扣|降价啦/;

        for (const key of Object.keys(data)) {
          if (Array.isArray(data[key])) {
            data[key] = data[key].filter(msg => {
              const sType = String(msg?.sessionType ?? msg?.session?.sessionType ?? "");
              if (sType && sType !== "1") return false;
              return !adKeywords.test(JSON.stringify(msg));
            });
          }
        }
      }
    }

    $done({ body: JSON.stringify(obj) });
  } catch (e) {
    console.log(`[闲鱼脚本异常] ${url} | ${e.message}`);
    $done({});
  }
}