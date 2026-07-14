import { useState } from "react";
import type{UserInput}from "./types"; //,ShippingMethod
import{allMethod}from "./data";
import{filterMethods,getPrice}from "./logic";

function App(){
    // ユーザー入力をstateで管理。state変数にユーザーの入力した値が入る。初期値は(0),(false)
    // 入力欄の状態管理。入力された情報と、画面への反映を管理
    const [length,setLength]=useState<string>("");
    const [width,setWidth]=useState<string>("");
    const [thickness,setThickness]=useState<string>("");
    const [weight,setWeight]=useState<string>("");
    const [needsTracking,setNeedsTracking]=useState<boolean>(false);
    const [hasLetter,setHasLetter]=useState<boolean>(false);
    // typesのUserInput型。stateで管理しているユーザーの入力をinputオブジェクトへ整形する
    const input:UserInput={
        length:Number(length),
        width:Number(width),
        thickness:Number(thickness),
        weight:Number(weight),
        needsTracking,
        hasLetter,
    };
    // 絞り込み機能。絞り込まれた送り方がfilteredへ入る。
    const filtered=filterMethods(input,allMethod);
    // 並び変え関数。filteredで絞り込まれた送り方が安い順に並び変えられる
    const sorted=filtered.sort(
        // getPrice関数に、送り方のデータとユーザーの入力した重さ・厚さを渡して、全体を並び替える
        (a,b)=>getPrice(a,input.weight,input.thickness)-getPrice(b,input.weight,input.thickness)
    );
    // 画面の設計
    return(
        <div style={{padding:"20px",maxWidth:"600px",margin:"0 auto"}}>
            <h1>郵便・送り方ガイド</h1>
            <div style={{marginBottom:"20px"}}>
                <h2>送りたいものの情報</h2>
                <p>※半角数字で入力してください</p>
                <div style={{marginBottom:"10px"}}>
                    縦(cm):
                    <input
                      type="number" min="0"
                    //   lengthを入力欄に表示
                      value={length}
                    //   入力欄への入力を感知して、入力欄の中身を数値に変換し、setLengthでlengthの更新
                      onChange={(e)=>setLength(e.target.value)}
                       />
                </div>
                <div style={{marginBottom:"10px"}} >
                    横(cm):
                    <input
                      type="number" min="0"
                      value={width}
                      onChange={(e)=>setWidth(e.target.value)}
                       />
                </div>
                <div style={{marginBottom:"10px"}}>
                    厚み(cm):
                    <input
                      type="number" min="0"
                      value={thickness}
                      onChange={(e)=>setThickness(e.target.value)}
                       />
                </div>
                <div style={{marginBottom:"10px"}}>
                    重さ(g):
                    <input
                      type="number" min="0"
                      value={weight}
                      onChange={(e)=>setWeight(e.target.value)}
                       />
                </div>
                <div style={{marginBottom:"10px"}}>
                    <label>
                        <input
                        // チェックボックスで入力を受け付ける
                         type="checkbox"
                        // stateのチェック状態を画面に表示
                         checked={needsTracking}
                        // チェックボックスの状態がtrueかfalseか（チェックされてるかどうか）を取得して、stateに反映
                         onChange={(e)=>setNeedsTracking(e.target.checked)}
                          />
                          追跡が必要
                    </label>
                </div>
                <div style={{marginBottom:"10px"}}>
                    <label>
                        <input
                         type="checkbox"
                         checked={hasLetter}
                         onChange={(e)=>setHasLetter(e.target.checked)}
                          />
                          信書を送る
                    </label>
                </div>
            </div>

            <div>
                <h2>送れる方法（安い順）</h2>
                {/* ソートが０件の場合。 */}
                {sorted.length===0?(
                    <p>条件に合う送り方が見つかりません</p>
                ):(
                    <ul style={{listStyle:"none",padding:0}}>
                        {/*絞り込んで安い順に並び替えた送り方を一つずつ取り出して、methodというラベルをつける
                            idを参照してリストに並べて表示 */}
                        {sorted.map((method)=>(
                            <li 
                            key={method.id}
                            style={{
                                border:"1px solid #ddd",
                                borderRadius:"8px",
                                padding:"16px",
                                marginBottom:"12px",
                                backgroundColor:"#fff",
                                boxShadow:"0 1px 3px rgba(0,0,0,0.1)",
                            }} >
                            {/* 一行目：名前と料金 */}
                            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:"8px"}}>
                                <strong style={{fontSize:"16px"}}>{method.name}</strong>
                                <span style={{fontSize:"18px",fontWeight:"bold",color:"#c0392b"}}>
                                    {getPrice(method,input.weight,input.thickness)}円
                                </span>
                            </div>

                            <div style={{fontSize:"13px",color:"#555",lineHeight:"1.8"}}>
                               {/* 詳細情報（料金を保存していないのでもう一度getPrice関数で料金を参照している） */}
                                速さ：{method.speed}/追跡：{method.hasTracking?"あり":"なし"}/
                                信書：{method.acceptLetter?"送れる":"送れない"}/
                                補償：{method.compensation?"あり":"なし"}/
                                <br />
                                着払：{method.collect?"可":"不可"}/
                                こわれもの等：{method.fragileOk?"可":"不可"}/
                                受取：{method.handDelivery?"手渡し":"ポスト投函"}/
                                日付指定：{method.dateDestination?"可":"不可"}/
                                切手貼付：{method.stampOk?"可":"不可"}/
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            
            <div style={{marginTop:"30px",fontSize:"14px",color:"#555"}}>
                <h3>ご注意</h3>
                <ul>    
                    <li>スプレー缶・リチウム電池・香水など航空危険物に該当する物品は、
                        引き受け制限や船便や陸送での配達となり遅れが生じる場合があります。</li>
                    {/* <li>抽象的な品名の注意</li> */}
                    {/* <li>窓口確認の案内</li> */}
                </ul>
                <p>
                2026年7月時点の料金・サービス内容をもとに作成しています。
                詳しくは
                <a href="https://www.post.japanpost.jp/" target="_blank" rel="noopener noreferrer">日本郵便公式サイト</a>
                をご確認ください。
                </p>   

            </div>
        </div>
         
    );
}

export default App;