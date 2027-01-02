// 更新日期：2027-01-02 00:53:00

(() => {
  const body = $response.body;
  const mod = (($request.url || "").match(/[?&]mod=([^&#]+)/) || [])[1] || "";
  if (!body || !mod) return $done({});

  const args = typeof $argument === "object" && $argument !== null ? $argument : {};
  const isTrue = (v) => v === true || v === "true";

  const hideMedal = isTrue(args.hide_medal);
  const hideLevel = isTrue(args.hide_level);
  const hideModerators = isTrue(args.hide_moderators);
  const hidePinned = isTrue(args.hide_pinned);

  const parseList = (raw) =>
    typeof raw === "string"
      ? raw
          .split(/[,，]/)
          .map((s) => s.trim().toLowerCase())
          .filter(Boolean)
      : [];

  const keywords = parseList(args.block_keywords);
  const blockedUsers = new Set(parseList(args.block_users));
  const blockedCategories = new Set(parseList(args.block_categories));

  const needRun =
    (mod === "forumdisplaynew" &&
      (hidePinned || keywords.length > 0 || blockedUsers.size > 0 || blockedCategories.size > 0 || hideMedal || hideLevel)) ||
    (mod === "search" && (keywords.length > 0 || blockedUsers.size > 0 || hideMedal || hideLevel)) ||
    (mod === "portal" && blockedCategories.size > 0) ||
    ((mod === "portal_list" || mod === "portal_rank" || mod === "portal_search") &&
      (keywords.length > 0 || blockedCategories.size > 0)) ||
    (mod === "forum" && hideModerators) ||
    (mod === "viewthread" && (blockedUsers.size > 0 || hideMedal || hideLevel));

  if (!needRun) return $done({});

  const hitKeyword = (...texts) => {
    if (keywords.length === 0) return false;
    return texts.some((t) => {
      if (typeof t !== "string" || !t) return false;
      const clean = t.replace(/<[^>]+>/g, "").toLowerCase();
      return keywords.some((kw) => clean.includes(kw));
    });
  };

  const hitSet = (set, val) => {
    if (set.size === 0 || typeof val !== "string" || !val) return false;
    return set.has(val.trim().toLowerCase());
  };

  let modified = false;

  const filterArr = (arr, pred) => {
    const res = arr.filter(pred);
    if (res.length !== arr.length) modified = true;
    return res;
  };

  const cleanPosts = (list) =>
    list.reduce((acc, item) => {
      if (!item || typeof item !== "object") {
        acc.push(item);
        return acc;
      }
      if (Number(item.first) !== 1 && hitSet(blockedUsers, item.author)) {
        modified = true;
        return acc;
      }
      if (hideMedal && Array.isArray(item.medals) && item.medals.length > 0) {
        item.medals = [];
        modified = true;
      }
      if (hideLevel && item.author_level != null) {
        item.author_level = null;
        modified = true;
      }
      acc.push(item);
      return acc;
    }, []);

  try {
    const obj = JSON.parse(body);
    if (obj && typeof obj === "object") {
      switch (mod) {
        case "forumdisplaynew":
        case "search": {
          const blockedTypeIds = new Set();

          if (mod === "forumdisplaynew" && blockedCategories.size > 0 && Array.isArray(obj.threadtypes)) {
            obj.threadtypes = filterArr(obj.threadtypes, (t) => {
              if (!t || typeof t !== "object") return true;
              if (hitSet(blockedCategories, t.name)) {
                if (t.id != null) blockedTypeIds.add(String(t.id));
                return false;
              }
              return true;
            });
          }

          if (Array.isArray(obj.threadlist)) {
            obj.threadlist = obj.threadlist.reduce((acc, item) => {
              if (!item || typeof item !== "object") {
                acc.push(item);
                return acc;
              }
              if (
                (hidePinned && Number(item.displayorder) > 0) ||
                hitSet(blockedUsers, item.author) ||
                hitSet(blockedCategories, item.typename) ||
                (blockedTypeIds.size > 0 && blockedTypeIds.has(String(item.typeid))) ||
                hitKeyword(item.subject)
              ) {
                modified = true;
                return acc;
              }
              if (hideMedal && Array.isArray(item.author_medal) && item.author_medal.length > 0) {
                item.author_medal = [];
                modified = true;
              }
              if (hideLevel && item.author_level != null) {
                item.author_level = null;
                modified = true;
              }
              acc.push(item);
              return acc;
            }, []);
          }
          break;
        }

        case "portal": {
          if (Array.isArray(obj.catlist)) {
            obj.catlist = filterArr(obj.catlist, (item) => !item || typeof item !== "object" || !hitSet(blockedCategories, item.name));
          }
          break;
        }

        case "portal_list":
        case "portal_rank":
        case "portal_search": {
          if (Array.isArray(obj.list)) {
            obj.list = filterArr(
              obj.list,
              (item) => !item || typeof item !== "object" || (!hitSet(blockedCategories, item.catname) && !hitKeyword(item.title, item.subtitle))
            );
          }
          break;
        }

        case "forum": {
          if (obj.data && Array.isArray(obj.data.moderators) && obj.data.moderators.length > 0) {
            obj.data.moderators = [];
            modified = true;
          }
          break;
        }

        case "viewthread": {
          if (Array.isArray(obj.postlist)) obj.postlist = cleanPosts(obj.postlist);
          if (Array.isArray(obj.sticklist)) obj.sticklist = cleanPosts(obj.sticklist);
          break;
        }
      }
    }

    return $done(modified ? { body: JSON.stringify(obj) } : {});
  } catch (e) {
    console.log(`[福利吧] JSON 解析失败: ${e.message}`);
    return $done({});
  }
})();