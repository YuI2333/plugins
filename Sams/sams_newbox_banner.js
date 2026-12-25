/*
 * 山姆上新页面：隐藏顶部滚动横幅
 */
if ($response && $response.body) {
  try {
    let obj = JSON.parse($response.body);
    if (obj && obj.data) {
      obj.data = null;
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