/*
 * 已弃用。山姆上新页面：探索新品默认改为「上新日历」排序 (sortType = 2)
 */
if ($request && $request.body) {
  try {
    let obj = JSON.parse($request.body);
    if (obj && obj.sortType !== 2) {
      obj.sortType = 2;
      $done({ body: JSON.stringify(obj) });
    } else {
      $done({});
    }
  } catch (e) {
    $done({});
  }
} else {
  $done({});
}