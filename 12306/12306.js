// 更新日期：2026-12-30 08:15:00
const url = $request.url;

if (url.endsWith("/getAdList")) {
  let placementNo = "";
  try {
    placementNo = JSON.parse($request.body).placementNo;
  } catch (e) {}

  let body = '{"code":"00","message":"0"}';
  if (placementNo === "0007") {
    body = '{"materialsList":[{"billMaterialsId":"1","filePath":"#","creativeType":1}],"advertParam":{"skipTime":1}}';
  } else if (placementNo === "G0054") {
    body = '{"code":"00","materialsList":[{}]}';
  }
  $done({ response: { body } });
} else if (url.endsWith("/mgw.htm")) {
  const op = $request.headers["operation-type"] || $request.headers["Operation-Type"] || "";
  op === "com.cars.otsmobile.newHomePageBussData" ? $done() : $done({});
} else {
  $done({});
}