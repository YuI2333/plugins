// 更新日期：2026-12-30 13:11:00
/**
 * @author fmz200 (Loon 精简优化版)
 * @function 小红书去广告、净化、解除下载限制、画质增强、隐藏视频
 */

(() => {
  const url = $request.url;
  const rsp_body = $response.body;
  if (!rsp_body) {
    $done({});
    return;
  }

  let obj;
  try {
    obj = JSON.parse(rsp_body);
  } catch (e) {
    $done({});
    return;
  }

  const getArg = (key) => {
    if (typeof $argument === "undefined" || !$argument) return false;
    if (typeof $argument === "object") {
      return $argument[key] === true || $argument[key] === "true";
    }
    const match = String($argument).match(new RegExp(`(?:^|&)${key}=([^&]*)`));
    return match ? match[1] === "true" : false;
  };

  const hideHomeVideo = getArg("hideHomeVideo");
  const hideSearchVideo = getArg("hideSearchVideo");

  if (url.includes("/search/banner_list")) {
    obj.data = {};
  } else if (url.includes("/search/hot_list")) {
    if (obj.data) obj.data.items = [];
  } else if (url.includes("/search/hint")) {
    if (obj.data) obj.data.hint_words = [];
  } else if (url.includes("/search/trending?")) {
    if (obj.data) {
      obj.data.queries = [];
      obj.data.hint_word = {};
    }
  } else if (url.includes("/search/notes?")) {
    if (obj.data?.items?.length > 0) {
      obj.data.items = obj.data.items.filter((i) => {
        if (i.model_type !== "note") return false;
        if (hideSearchVideo && i.note?.type !== "normal") return false;
        return true;
      });
    }
  } else if (url.includes("/system_service/config?")) {
    if (obj.data) {
      for (const k of ["app_theme", "loading_img", "splash", "store"]) {
        delete obj.data[k];
      }
    }
  } else if (url.includes("/system_service/splash_config")) {
    if (obj?.data?.ads_groups?.length > 0) {
      for (const i of obj.data.ads_groups) {
        i.start_time = 3818332800;
        i.end_time = 3818419199;
        if (i?.ads?.length > 0) {
          for (const ii of i.ads) {
            ii.start_time = 3818332800;
            ii.end_time = 3818419199;
          }
        }
      }
    }
  } else if (url.includes("/note/imagefeed?") || url.includes("/note/feed?")) {
    if (obj?.data?.[0]?.note_list?.length > 0) {
      for (const item of obj.data[0].note_list) {
        if (item?.media_save_config) {
          item.media_save_config.disable_save = false;
          item.media_save_config.disable_watermark = true;
          item.media_save_config.disable_weibo_cover = true;
        }
        if (item?.share_info?.function_entries?.length > 0) {
          if (item.share_info.function_entries[0]?.type !== "video_download") {
            item.share_info.function_entries.unshift({ type: "video_download" });
          }
        }
        if (Array.isArray(item.function_switch)) {
          item.function_switch.forEach((s) => {
            if (s?.type === "image_download") s.enable = true;
          });
        }
        if (Array.isArray(item.note_text_press_options)) {
          if (!item.note_text_press_options.some((o) => o.key === "copy")) {
            item.note_text_press_options.push({ key: "copy", extra: "" });
          }
        }
        if (item.hash_tag) {
          item.hash_tag = item.hash_tag.filter((tag) => tag.type !== "interact_vote");
        }
      }

      const images_list = obj.data[0].note_list[0].images_list;
      if (images_list) {
        obj.data[0].note_list[0].images_list = imageEnhance(JSON.stringify(images_list));
        $persistentStore.write(JSON.stringify(images_list), "fmz200.xiaohongshu.feed.rsp");
      }
    }
  } else if (url.includes("/note/live_photo/save")) {
    const rsp = $persistentStore.read("fmz200.xiaohongshu.feed.rsp");
    if (!rsp) {
      $done({ body: rsp_body });
      return;
    }
    try {
      const cache_body = JSON.parse(rsp);
      const new_data = [];
      for (const images of cache_body) {
        const masterUrl = images?.live_photo?.media?.stream?.h265?.[0]?.master_url;
        if (images.live_photo_file_id && masterUrl) {
          new_data.push({
            file_id: images.live_photo_file_id,
            video_id: images.live_photo.media.video_id,
            url: masterUrl
          });
        }
      }
      if (obj.data?.datas) {
        replaceUrlContent(obj.data.datas, new_data);
      } else {
        obj = { code: 0, success: true, msg: "success", data: { datas: new_data } };
      }
    } catch (e) {
      $done({ body: rsp_body });
      return;
    }
  } else if (url.includes("/note/widgets")) {
    if (obj?.data) {
      for (const k of ["cooperate_binds", "generic", "note_next_step", "widget_list"]) {
        delete obj.data[k];
      }
    }
  } else if (url.includes("/v3/note/videofeed?")) {
    if (obj?.data?.length > 0) {
      for (const item of obj.data) {
        if (item?.media_save_config) {
          item.media_save_config.disable_save = false;
          item.media_save_config.disable_watermark = true;
          item.media_save_config.disable_weibo_cover = true;
        }
        if (item?.share_info?.function_entries?.length > 0) {
          if (item.share_info.function_entries[0]?.type !== "video_download") {
            item.share_info.function_entries.unshift({ type: "video_download" });
          }
        }
      }
    }
  } else if (url.includes("/v4/note/videofeed")) {
    if (obj.data?.length > 0) {
      const videoData = [];
      for (const item of obj.data) {
        if (item?.media_save_config) {
          item.media_save_config.disable_save = false;
          item.media_save_config.disable_watermark = true;
          item.media_save_config.disable_weibo_cover = true;
        }
        if (item?.function_switch?.length > 0) {
          for (const switchItem of item.function_switch) {
            if (switchItem.type === "video_download") {
              switchItem.enable = true;
              if (switchItem.reason) delete switchItem.reason;
            }
          }
        }
        if (item?.share_info?.function_entries?.length > 0) {
          if (!item.share_info.function_entries.some((e) => e.type === "video_download")) {
            item.share_info.function_entries.push({ type: "video_download" });
          }
        }
        const selectedStream = selectBestStream(
          item?.video_info_v2?.media?.stream?.h265,
          item?.video_info_v2?.media?.stream?.h264
        );
        if (item?.id && selectedStream?.master_url) {
          videoData.push({ id: item.id, url: selectedStream.master_url });
        }
      }
      if (videoData.length > 0) {
        $persistentStore.write(JSON.stringify(videoData), "redBookVideoFeed");
      }
    }
  } else if (url.includes("/v10/note/video/save")) {
    const rawCache = $persistentStore.read("redBookVideoFeed");
    if (rawCache && obj.data?.note_id) {
      try {
        const videoFeed = JSON.parse(rawCache);
        const target = videoFeed?.find((item) => item.id === obj.data.note_id);
        if (target?.url) obj.data.download_url = target.url;
      } catch (e) {}
    }
    if (obj.data?.disable) {
      delete obj.data.disable;
      delete obj.data.msg;
      obj.data.status = 2;
    }
  } else if (url.includes("/user/followings/followfeed")) {
    if (obj?.data?.items?.length > 0) {
      obj.data.items = obj.data.items.filter((i) => i?.recommend_reason === "friend_post");
    }
  } else if (url.includes("/v4/followfeed")) {
    if (obj?.data?.items?.length > 0) {
      obj.data.items = obj.data.items.filter((i) => i?.recommend_reason !== "recommend_user");
    }
  } else if (url.includes("/homefeed")) {
    if (obj?.data?.length > 0) {
      obj.data = obj.data.filter((item) => {
        if (hideHomeVideo && item?.type !== "normal") return false;
        if (
          item?.model_type === "live_v2" ||
          item?.hasOwnProperty("ads_info") ||
          item?.hasOwnProperty("card_icon") ||
          item?.note_attributes?.includes("goods")
        ) {
          return false;
        }
        if (item?.related_ques) delete item.related_ques;
        return true;
      });
    }
  } else if (url.includes("/localfeed")) {
    if (obj?.data?.length > 0) {
      obj.data = obj.data.filter((item) => item?.type === "normal");
    }
  } else if (
    url.includes("/api/sns/v5/note/comment/list?") ||
    url.includes("/api/sns/v3/note/comment/sub_comments?")
  ) {
    replaceRedIdWithFmz200(obj.data);
    const livePhotos = [];
    const commentVideos = [];
    let note_id = "";

    if (obj.data?.comments?.length > 0) {
      note_id = obj.data.comments[0].note_id;
      for (const comment of obj.data.comments) {
        fixCommentType(comment);
        extractLivePhotos(comment.pictures, livePhotos);

        if (comment.sub_comments?.length > 0) {
          for (const sub_comment of comment.sub_comments) {
            fixCommentType(sub_comment);
            extractLivePhotos(sub_comment.pictures, livePhotos);
          }
        }

        if (comment?.videos?.length > 0) {
          for (const video of comment.videos) {
            if (video?.video_id && video?.video_info) {
              try {
                const videoObj = JSON.parse(video.video_info);
                const stream = selectBestStream(videoObj?.stream?.h265, videoObj?.stream?.h264);
                if (stream?.master_url) {
                  commentVideos.push({
                    videId: video.video_id,
                    videoUrl: stream.master_url
                  });
                }
              } catch (e) {}
            }
          }
        }
      }
    }

    if (livePhotos.length > 0) {
      saveCommentMediaCache("fmz200.xiaohongshu.comments.rsp", "livePhotos", note_id, livePhotos);
    }
    if (commentVideos.length > 0) {
      saveCommentMediaCache("fmz200.xiaohongshu.comments.videos.rsp", "videos", note_id, commentVideos);
    }
  } else if (url.includes("/api/sns/v1/interaction/comment/video/download?")) {
    const targetId = obj.data?.video?.video_id;
    if (targetId) {
      let matched = matchCommentMediaCache("fmz200.xiaohongshu.comments.rsp", "livePhotos", targetId, obj.data.video);
      if (!matched) {
        matchCommentMediaCache("fmz200.xiaohongshu.comments.videos.rsp", "videos", targetId, obj.data.video);
      }
    }
  }

  $done({ body: JSON.stringify(obj) });

  function saveCommentMediaCache(storageKey, listKey, noteId, newList) {
    let cacheObj = { noteId, [listKey]: newList };
    const raw = $persistentStore.read(storageKey);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed.noteId === noteId && Array.isArray(parsed[listKey])) {
          cacheObj[listKey] = deduplicateByVideId(parsed[listKey].concat(newList));
        }
      } catch (e) {}
    }
    $persistentStore.write(JSON.stringify(cacheObj), storageKey);
  }

  function matchCommentMediaCache(storageKey, listKey, targetId, videoObj) {
    const raw = $persistentStore.read(storageKey);
    if (!raw) return false;
    try {
      const parsed = JSON.parse(raw);
      const list = parsed?.[listKey];
      if (Array.isArray(list)) {
        const found = list.find((item) => item.videId === targetId);
        if (found?.videoUrl) {
          videoObj.video_url = found.videoUrl;
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function imageEnhance(jsonStr) {
    if (!jsonStr) return [];
    const imageQuality = $persistentStore.read("fmz200.xiaohongshu.imageQuality");
    if (imageQuality === "original") {
      jsonStr = jsonStr.replace(/\?imageView2\/2[^&]*(?:&redImage\/frame\/0)/, "?imageView2/0/format/png&redImage/frame/0");
    } else {
      jsonStr = jsonStr
        .replace(/imageView2\/2\/w\/\d+\/format/g, "imageView2/2/w/2160/format")
        .replace(/imageView2\/2\/h\/\d+\/format/g, "imageView2/2/h/2160/format");
    }
    try {
      return JSON.parse(jsonStr);
    } catch (e) {
      return [];
    }
  }

  function replaceUrlContent(collectionA, collectionB) {
    const videoBaseRegex = /(.*\.(mp4|mov|webm|m3u8|ts|avi|mkv|flv))/i;
    collectionA.forEach((itemA) => {
      const itemB = collectionB.find((b) => b.file_id === itemA.file_id);
      if (itemB) {
        if (itemA.url !== "") {
          const match = itemB.url.match(videoBaseRegex);
          itemA.url = match ? match[1] : itemB.url;
        } else {
          itemA.url = itemB.url;
        }
        itemA.author = "@fmz200";
      }
    });
  }

  function deduplicateByVideId(list) {
    const seen = new Set();
    return list.filter((item) => {
      if (seen.has(item.videId)) return false;
      seen.add(item.videId);
      return true;
    });
  }

  function replaceRedIdWithFmz200(data) {
    if (Array.isArray(data)) {
      data.forEach(replaceRedIdWithFmz200);
    } else if (typeof data === "object" && data !== null) {
      if ("red_id" in data) {
        data.fmz200 = data.red_id;
        delete data.red_id;
      }
      Object.keys(data).forEach((key) => replaceRedIdWithFmz200(data[key]));
    }
  }

  function selectBestStream(h265List, h264List) {
    const sortStream = (a, b) => {
      const resA = (a.width || 0) * (a.height || 0);
      const resB = (b.width || 0) * (b.height || 0);
      if (resB !== resA) return resB - resA;
      return (b.avg_bitrate || 0) - (a.avg_bitrate || 0);
    };
    const pick = (list) => {
      if (!Array.isArray(list) || list.length === 0) return null;
      const sorted = list.filter((v) => !!v.master_url).sort(sortStream);
      return sorted[0] || null;
    };
    return pick(h265List) || pick(h264List);
  }

  function fixCommentType(comment) {
    if (comment.comment_type === 3) comment.comment_type = 2;
    if (comment.media_source_type === 1) comment.media_source_type = 0;
  }

  function extractLivePhotos(pictures, livePhotos) {
    if (!pictures?.length) return;
    for (const picture of pictures) {
      if (picture.video_id && picture.video_info) {
        try {
          const picObj = JSON.parse(picture.video_info);
          const bestStream = selectBestStream(picObj.stream?.h265, picObj.stream?.h264);
          if (bestStream?.master_url) {
            livePhotos.push({
              videId: picture.video_id,
              videoUrl: bestStream.master_url
            });
          }
        } catch (e) {}
      }
    }
  }
})();
