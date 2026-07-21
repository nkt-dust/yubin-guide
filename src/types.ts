export interface weightPriceRow{
    maxWeight:number;
    price:number;
}
export interface thicknessPriceRow{
    maxThickness:number;
    price:number;
}
export interface ShippingMethod{
    id:number;
    name:string;
    // price:number;
    basePrice?:number;
    weightPriceTable?:weightPriceRow[];
    thicknessPriceTable?:thicknessPriceRow[];
    maxLength:number;   //cm
    maxWidth:number;    //cm
    maxThickness:number|null;    //cm
    maxTotalSize:number|null;   
    maxWeight:number;   //g
    hasTracking:boolean;
    speed:"最速"|"準速"|"普通"|"遅い";
    acceptLetter:boolean;
    // 着払
    collect:boolean;
    compensation:boolean;
    // こだわり条件をどうデータにするか
    // こわれもの指定ができれば下積みや逆さま厳禁もできる。fragileOkだけで絞り込み、他の取り扱いもカードにのせておく。
    fragileOk:boolean;
    handDelivery:boolean;
    // 配達日は選べる条件がある。配達日と配達日時、配達時間帯という種類がある。配達時間帯は第一段階で実装しなくてもいい。
    dateDestination:boolean;
    // 切手で料金を払えるか（貼付できるか）
    stampOk:boolean;
    //officialUrl:string;
}
export interface UserInput{
        length:number;
        width:number;
        thickness:number;
        weight:number;
        needsTracking:boolean;
        hasLetter:boolean;
        // 他の条件は後から追加（絞り込みロジック参照）
    }
