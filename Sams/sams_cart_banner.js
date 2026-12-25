// 更新日期：2026-12-25 18:04:00
let body = $response.body;

if (body) {
    try {
        let obj = JSON.parse(body);
        let data = obj.data;

        if (data) {
            if (data.bannerInfo) {
                data.bannerInfo.deliveryDelayTipsNewList = [];
                data.bannerInfo.deliveryDelayTips = "";
            }

            if (Array.isArray(data.floorInfoList)) {
                const goodsListKeys = [
                    "normalGoodsList",
                    "promotionFloorGoodsList",
                    "shortageStockGoodsList",
                    "outOfStockGoodsList",
                    "allOutOfStockGoodsList"
                ];

                for (let i = 0; i < data.floorInfoList.length; i++) {
                    let floor = data.floorInfoList[i];
                    if (floor) {
                        if (
                            floor.floorDeliveryNewDesc &&
                            (floor.floorDeliveryNewDesc.includes("全城配") ||
                                floor.floorDeliveryNewDesc.includes("最快1小时") ||
                                floor.floorDeliveryNewDesc.includes("精准小时达"))
                        ) {
                            floor.floorDeliveryNewDesc = "";
                        }
                        if (
                            floor.floorDeliveryDesc &&
                            (floor.floorDeliveryDesc.includes("全城配") ||
                                floor.floorDeliveryDesc.includes("最快1小时") ||
                                floor.floorDeliveryDesc.includes("精准小时达"))
                        ) {
                            floor.floorDeliveryDesc = "";
                        }
                        if (floor.floorDeliveryDescTwo && floor.floorDeliveryDescTwo.includes("全城配")) {
                            floor.floorDeliveryDescTwo = "";
                        }
                        if (floor.floorDeliveryDescThree && floor.floorDeliveryDescThree.includes("配送时段随心选")) {
                            floor.floorDeliveryDescThree = "";
                        }

                        for (let k = 0; k < goodsListKeys.length; k++) {
                            let list = floor[goodsListKeys[k]];
                            if (Array.isArray(list)) {
                                for (let j = 0; j < list.length; j++) {
                                    let item = list[j];
                                    if (item && Array.isArray(item.tagInfo)) {
                                        item.tagInfo = item.tagInfo.filter(
                                            tag => !(tag && tag.title && tag.title.includes("不支持7天无理由"))
                                        );
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        body = JSON.stringify(obj);
    } catch (e) {
    }
}

$done({ body });