import type{ShippingMethod,UserInput}from "./types";
// ：のあとは型定義。inputとmethodsを引数に、ShippingMethod型の配列を返す。
// function filterMethodsで関数（外に値を返すのにreturnが必要）
// ユーザーの入力情報から絞り込み、条件に一致した送り方を返す
export function filterMethods(input:UserInput,methods:ShippingMethod[]):ShippingMethod[]{
    return methods.filter((method)=>{
        return( 
        // 未入力の場合も絞り込まない
        (input.length===0||input.length<=method.maxLength)&&
        (input.width===0||input.width<=method.maxWidth)&&
        (input.thickness===0||method.maxThickness===null||input.thickness<=method.maxThickness)&&
        (input.weight===0||input.weight<=method.maxWeight)&&
        // 「追跡必要かつ追跡不可」の場合だけ消す⇒追跡が不要または追跡が可能なら残す(true)
        (!input.needsTracking||method.hasTracking)&&
        // 「信書を含まないまたは信書を送れる」場合を残す
        (!input.hasLetter||method.acceptLetter)
        );
    });
}

// getPrice関数。送り方（ShippingMethod型）と重さ（数字）を引数に、数字を返す。
export function getPrice(method:ShippingMethod,weight:number,thickness:number):number{
    // 「!==undefined⇒値が入っている」
    if(method.basePrice !==undefined){
        return method.basePrice;
        // method.priceTableに値が入っているか確認してから進む
    }else if(method.weightPriceTable){
 // method.priceTableから一行ずつ取り出して、送るものの重さより最大重量の大きい最初の行を探す。
//  「const row⇒条件に合ったものが一つだけ入る」
// 「find((item)⇒method.priceTableから一行ずつ取り出して条件に合うか判断するときに一時的に入れる」
// rowが二つあるのがわかりにくくて、内側はitemにしてみた
        const row=method.weightPriceTable.find((item)=>weight<=item.maxWeight);
        if(row){
        // 「row⇒結果。weightとpriceを持つ」
        return row.price;
        };
    }else if(method.thicknessPriceTable){
        const row=method.thicknessPriceTable.find((item)=>thickness<=item.maxThickness);
        if(row){
            return row.price;
        };
    }
    // basePriceもpriceTableもどちらもない時は０を返す
    return 0;
    
}

