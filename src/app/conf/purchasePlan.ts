import { JoinGoodsType, MemberPurchaseType } from "@/types/purchase"

export const FREE_JOIN_PACKAGE_ID_JA = 20030636
export const FREE_JOIN_PACKAGE_ID_NON_JA = 20010827

export const GUEST_PURCHASE_JA: Array<JoinGoodsType> = [
  {
    points: 35,
    price: 50,
    bonus: 10,
    package_id: 20035696,
  },
  {
    points: 65,
    price: 100,
    bonus: 15,
    package_id: 20035706,
  },
  {
    points: 125,
    price: 200,
    bonus: 25,
    package_id: 20046456,
  },
  {
    points: 185,
    price: 300,
    bonus: 35,
    package_id: 20046466,
  },
]

/*
205 http://redmine.vc/issues/16208
+----------+----------+-------------------------------------------+-------+--------+------+
| Goods    | Package  | Description                               | Price | Points | Type |
+----------+----------+-------------------------------------------+-------+--------+------+
| 20035306 | 20034366 | DXLIVE Add $20/10pt Mobile 205            | 20    | 10     | 205  |
+----------+----------+-------------------------------------------+-------+--------+------+
| 20021617 | 20021407 | DXLIVE Add $40/22pt Mobile 205            | 40    | 22     | 205  |
+----------+----------+-------------------------------------------+-------+--------+------+
| 20044706 | 20042646 | DXLIVE Add $60/33pt Mobile 205            | 60    | 33     | 205  |
+----------+----------+-------------------------------------------+-------+--------+------+
| 20037646 | 20036386 | DXLIVE Add $100/56pt Mobile 205           | 100   | 56     | 205  |
+----------+----------+-------------------------------------------+-------+--------+------+
| 20032596 | 20031796 | DXLIVE Add $150/85pt Mobile 205           | 150   | 85     | 205  |
+----------+----------+-------------------------------------------+-------+--------+------+
| 20046436 | 20044226 | DXLIVE Add $250/144pt Mobile 205          | 250   | 144    | 205  |
+----------+----------+-------------------------------------------+-------+--------+------+
| 20046446 | 20044236 | DXLIVE Add $500/303pt Mobile 205          | 500   | 303    | 205  |
+----------+----------+-------------------------------------------+-------+--------+------+
| 20046456 | 20044246 | DXLIVE Add $1000/618pt Mobile 205         | 1000  | 618    | 205  |
+----------+----------+-------------------------------------------+-------+--------+------+
| 20046466 | 20044256 | DXLIVE Add $2000/1266pt Mobile 205        | 2000  | 1266   | 205  |
+----------+----------+-------------------------------------------+-------+--------+------+
| 20038666 | 20037286 | DXLIVE Add $3000/1943pt Mobile 205        | 3000  | 1943   | 205  |
+----------+----------+-------------------------------------------+-------+--------+------+
*/

export const MEMBER_205_PURCHASE_JA: Array<MemberPurchaseType> = [
  {
    goods_id: 20035306,
    package_id: 20034366,
    price: 20,
    point: 10,
  },
  {
    goods_id: 20021617,
    package_id: 20021407,
    price: 40,
    point: 22,
  },
  {
    goods_id: 20044706,
    package_id: 20042646,
    price: 60,
    point: 33,
  },
  {
    goods_id: 20037646,
    package_id: 20036386,
    price: 100,
    point: 56,
  },
  {
    goods_id: 20032596,
    package_id: 20031796,
    price: 150,
    point: 85,
  },
  {
    goods_id: 20046436,
    package_id: 20044226,
    price: 250,
    point: 144,
  },
  {
    goods_id: 20046446,
    package_id: 20044236,
    price: 500,
    point: 303,
  },
  {
    goods_id: 20046456,
    package_id: 20044246,
    price: 1000,
    point: 618,
  },
  {
    goods_id: 20046466,
    package_id: 20044256,
    price: 2000,
    point: 1266,
  },
  {
    goods_id: 20038666,
    package_id: 20037286,
    price: 3000,
    point: 1943,
  },
]

/* http://redmine.vc/issues/16263
Campaign Stat
PST: 12/02 (Tue) 12:30
JST: 12/03 (Wed) 05:30

Rollback
PST: 12/11 (Thu) 12:30
JST: 12/12 (Fri) 05:30

206 http://redmine.vc/issues/16263#note-2
+----------+----------+------------------------------------------------+-------+--------+---------+
| Goods    | Package  | Description                                    | Price | Points | Type    |
+----------+----------+------------------------------------------------+-------+--------+---------+
| 20046516 | 20044306 | DXLIVE Add $30/15pt Mobile 206                 | 30    | 15     | 206     |
+----------+----------+------------------------------------------------+-------+--------+---------+
| 20046526 | 20044316 | DXLIVE Add $60/31pt Mobile 206                 | 60    | 31     | 206     |
+----------+----------+------------------------------------------------+-------+--------+---------+
| 20046536 | 20044326 | DXLIVE Add $120/63pt Mobile 206                | 120   | 63     | 206     |
+----------+----------+------------------------------------------------+-------+--------+---------+
| 20043516 | 20041496 | DXLIVE Add $250/144pt Mobile 206               | 250   | 144    | 206     |
+----------+----------+------------------------------------------------+-------+--------+---------+
| 20037676 | 20036416 | DXLIVE Add $500/303pt Mobile 206               | 500   | 303    | 206     |
+----------+----------+------------------------------------------------+-------+--------+---------+
| 20037696 | 20036436 | DXLIVE Add $1000/618pt Mobile 206              | 1000  | 618    | 206     |
+----------+----------+------------------------------------------------+-------+--------+---------+
| 20037706 | 20036446 | DXLIVE Add $2000/1266pt Mobile 206             | 2000  | 1266   | 206     |
+----------+----------+------------------------------------------------+-------+--------+---------+
| 20049416 | 20047056 | DXLIVE Add $3000/1943pt Mobile 206             | 3000  | 1943   | 206     |
+----------+----------+------------------------------------------------+-------+--------+---------+

206 http://redmine.vc/issues/16336
+----------+----------+--------------------------------------------+-------+--------+------+
| Goods    | Package  | Description                                | Price | Points | Type |
+----------+----------+--------------------------------------------+-------+--------+------+
| 20044696 | 20042636 | DXLIVE Add $60/33pt Mobile 206             | 60    | 33     | 206  |
+----------+----------+--------------------------------------------+-------+--------+------+
| 20035056 | 20034116 | DXLIVE Add $120/67pt Mobile 206            | 120   | 67     | 206  |
+----------+----------+--------------------------------------------+-------+--------+------+
*/

export const MEMBER_206_PURCHASE_JA: Array<MemberPurchaseType> = [
  {
    goods_id: 20046516,
    package_id: 20044306,
    price: 30,
    point: 15,
  },
  {
    goods_id: 20044696,
    package_id: 20042636,
    price: 60,
    point: 33,
  },
  {
    goods_id: 20035056,
    package_id: 20034116,
    price: 120,
    point: 67,
  },
  {
    goods_id: 20043516,
    package_id: 20041496,
    price: 250,
    point: 144,
  },
  {
    goods_id: 20037676,
    package_id: 20036416,
    price: 500,
    point: 303,
  },
  {
    goods_id: 20037696,
    package_id: 20036436,
    price: 1000,
    point: 618,
  },
  {
    goods_id: 20037706,
    package_id: 20036446,
    price: 2000,
    point: 1266,
  },
  {
    point: 1943,
    price: 3000,
    package_id: 20047056,
    goods_id: 20049416,
  },
]

/* http://redmine.vc/issues/15605 
   event purchase list for Mobile
'goods_id','package_id','goods_name',                 'price', 'point'
'20046546','20044336','DXLIVE Add $250/155pt   [MOB]','250.00', '155.00'
'20035646','20034696','DXLIVE Add $500/315pt   [MOB]','500.00', '315.00'
'20034836','20033896','DXLIVE Add $1000/650pt  [MOB]','1000.00','650.00'
'20048976','20046666','DXLIVE Add $2000/1335pt [MOB]','2000.00','1335.00'
'20049006','20046696','DXLIVE Add $3000/2063pt [MOB]','3000.00','2063.00'
 */

export const MEMBER_205_EVENT_PURCHASE_JA: Array<MemberPurchaseType> = [
  {
    point: 8,
    price: 16,
    package_id: 20036256,
    goods_id: 20037506,
  },
]
export const MEMBER_EVENT_PURCHASE_JA: Array<MemberPurchaseType> = [
  {
    point: 15,
    price: 30,
    package_id: 20044306,
    goods_id: 20046516,
  },
  {
    point: 31,
    price: 60,
    package_id: 20044316,
    goods_id: 20046526,
  },
  {
    point: 68,
    price: 120,
    package_id: 20031186,
    goods_id: 20031966,
    base_pt: 63,
  },
  {
    point: 155,
    price: 250,
    package_id: 20044336,
    goods_id: 20046546,
    base_pt: 144,
  },
  {
    point: 315,
    price: 500,
    package_id: 20034696,
    goods_id: 20035646,
    base_pt: 303,
  },
  {
    point: 650,
    price: 1000,
    package_id: 20033896,
    goods_id: 20034836,
    base_pt: 618,
  },
  {
    point: 1335,
    price: 2000,
    package_id: 20046666,
    goods_id: 20048976,
    base_pt: 1266,
  },
  {
    point: 2063,
    price: 3000,
    package_id: 20046696,
    goods_id: 20049006,
    base_pt: 1943,
  },
]

export const PROMO_MEMBER_PURCHASE_JA: Array<MemberPurchaseType> = [
  {
    point: 15,
    price: 15,
    package_id: 20044906,
    goods_id: 20047126,
    onSale: true,
  },
  {
    point: 115,
    price: 200,
    package_id: 20044006,
    goods_id: 20046166,
  },
  {
    point: 303,
    price: 500,
    package_id: 20044376,
    goods_id: 20046586,
  },
]

export const HIGH_ROLLER_PURCHASE: Array<MemberPurchaseType> = [
  {
    point: 3250,
    price: 5000,
    package_id: 20017777,
    goods_id: 11097833,
  },
]
export const SUPER_HIGH_ROLLER_PURCHASE: Array<MemberPurchaseType> = [
  {
    point: 6500,
    price: 10000,
    package_id: 20047466,
    goods_id: 20049926,
  },
]

export const SUPER_HIGH_ROLLER_MASTER_USER_ID_PROD: Array<number> = [
  77060251, 74731073, 75339493, 75715993, 77653061, 79272471,
]

export const SUPER_HIGH_ROLLER_MASTER_USER_ID_STG: Array<number> = [
  36110889, 35980636, 35312220,
]

export const SUPER_HIGH_ROLLER_MASTER_USER_ID: Array<number> =
  process.env.ENV === "production"
    ? SUPER_HIGH_ROLLER_MASTER_USER_ID_PROD
    : SUPER_HIGH_ROLLER_MASTER_USER_ID_STG

/*
https://giganik.atlassian.net/browse/VCVWMR-274
Change below pachages(goodsids) for 205 and 206: 

Replase 20046546 for 20043516 ($250 plan)
Replase 20046556 for 20037676 ($500 plan)
Replace 20046566 for 20037696 ($1000 plan)
Replace 20048976 for 20037706 ($2000 plan)
Replace 20049006 for 20049416 ($3000 plan)

Show GoodsID:20050976 for super high roller.
MID: 77060251, 77653061, 79272471



This is before the release
/* JA			
  PackageID	GoodsID	 Price	Points
  20044306	20046516	30	15
  20044316	20046526	60	31
  20044326	20046536	120	63
  20044336	20046546	250	140
  20044346	20046556	500	290
  20044356	20046566	1000	590
   */

/* EN			
  PackageID	GoodsID	 Price	Points
  20046526	20048816	30	15
  20046536	20048826	60	31
  20046546	20048836	120	63
  20046556	20048846	250	140
  20046566	20048856	500	290
  20046576	20048866	1000	590 
   */
