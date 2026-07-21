## 開発ログ
~6/16
- 当初maxThicknessをnumberの制限をしていたが、レターパックプラスが厚さ制限がないことからnullも選択できるようにUnion型にした。

- 料金の持ち方について、固定料金（レターパックなど）と変動料金（定形外など）が混在するため、basePrice（固定料金）とpriceTable（変動料金）の２つをオプショナルで持つ設計にした。送り方ごとにどちらかの料金を持つ。

- priceTableは「重さ上限と料金のペア」を作り、配列で表現。PriceRow型を作り、PriceRow[]として持たせた。

- 追跡の絞り込み条件
    「input.needsTracking===method.hasTracking」では追跡不要と入力した場合に、追跡のない送り方も消去してしまう。
    ⇒追跡不要なら、追跡がある方法も候補に残す。
    ⇒「追跡必要かつ追跡不可」の場合だけ消す⇒追跡が不要または追跡が可能なら残す
    !input.needsTracking||method.hasTracking
- 信書の絞り込み条件
    信書を送るかつ信書不可の場合のみ絞りたい
    ⇒信書を含まないまたは信書可能なら残す
    !input.hasLetter||method.acceptLetter
- 論理演算子の優先順位
   &&が||より先に計算される。
    そのため、(!input.needsTracking||method.hasTracking)のように塊を()で囲むことで
    意図しない誤作動を防げる
- テスト
    仮のユーザー入力情報
        const testInput:UserInput={
        length:20,
        width:15,
        thickness:2,
        weight:300,
        needsTracking:false,
        hasLetter:true,
        };

    現在の実装済みの送り方
        const allMethod:ShippingMethod[]=[
        letterPackLight,
        letterPackPlus,
        smartLetter,
        miniLetter,
        teikei,
        teikeigaikikakunai,
        ];

    | 名前 | 想定される結果 | 実際の結果 |
    |------|----------|--------|
    | 1.letterPackLight | 〇 |〇 |
    | 2.letterPackPlus | 〇 | 〇 |
    | 3.smartLetter | 〇 | 〇 |
    | 4.miniLetter | × | × |
    | 5.teikei | × | × |
    | 6.teikeigaikikakunai | 〇（price=510） | 〇 |
        
        ☆teikeigaikikakunaiの(priceTable)が[[object],[object],,,,]という表示になってしまった。⇒console.logの、配列の中のオブジェクトを深く展開しないという仕様。

6/17
現場の職員が航空危険物のルールに辟易しているのをみて、なんとか解決できないかと思った。

6/19
sortのルール
    「配列.sort((a,b)=>比較結果)」
    aとbを比べて、結果が
    ・マイナスならaを前に
    ・プラスならbを前に
    ・0ならそのまま
    どちらが大きいか比べている
    三種類以上配列があっても、二個ずつ比較する作業を繰り返して全体を並べ替えることができる。
- getPrice関数
    固定料金(basePrice)と変動料金(priceTable)で処理を分岐。
    変動料金は「find」で重さが収まる最初の行を探してpriceを返す。
    findは見つからないとundefinedを返すため、if(row)で存在を確認してからrow.priceを取り出す。
    どちらもない場合は0を返す。
    *find内の変数はrowと重複して紛らわしいためitemに変更。

- 料金計算テスト成功
    レターパックライト＝430、定形外（300g）＝510、定形外（80g）＝180
    すべて予定通り。固定料金・変動料金どちらも正しく表示できた。
    console.log("===料金計算テスト===");
    console.log("レターパックライト：",getPrice(letterPackLight,300));
    console.log("定形外規格内(300g)：",getPrice(teikeigaikikakunai,300));
    console.log("定形外規格内(80g)：",getPrice(teikeigaikikakunai,80));
- コンポーネント分割
    型定義はtype.ts、送り方のデータはdata.ts、絞り込み関数や料金算出関数はlogic.tsへと分割した。
    送り方データの名前（letterPackLight）などは廃止。テストコードはApp.tsxへ移動。App.tsxはアプリの司令塔(state管理・画面の設計)。
    型をimportする時は「import type{型名}」と書く。
    (verbatimModuleSyntax有効時のルール。型と値を区別するため)
    
6/21
- 画面設計
    入力フォーム＋結果カードの１画面構成で実装開始
- 入力欄挙動修正
    初期値が０で入力欄を選択して数字を入力しても、入力を受け付けてくれず、上下のボタンで上げるか下げるかしかできない。空白にならないようにしてる。
    ⇒初期値が入っていることが原因。
    「const [length,setLength]=useState<number>(0);」この形だと入力欄を空欄にできず、
    「value={length}」で０が常に表示される
    ⇒・解決策１：stateの型をstringにして、初期値を「""」で空欄にする。計算の時にNumber()で変換する。
        ⇒解決可。しかし、入力は数字に限定しておきたい。
    　・解決策２：初期値を空文字や、表示を工夫する。
        ⇒inputのvalueを「0の時は空文字、0以外の時はlengthを表示」するようにする。
        「value={length===0?"":length}」trueの時は""、falseの時はlengthを表示。
        ⇒解決可。しかし、ユーザーが０を入力しても入力欄に表示されないため混乱させる可能性。
    　・解決策３：union型でnullを許可する。stateをnumber|nullにして初期値を未入力状態にする。
        ⇒valueも「value={length ?? ""}」と変更する必要がある。
        未入力状態をユーザーが消してしまうと０が表示されて消えない。
    　・解決策４：string型にして「type="number"」を使い、数字以外を弾く。計算するときに「Number()」で数値に変換。
        ⇒「type="number"」はブラウザが入力欄への数字以外の入力を基本的に弾く。string型にしても、入るのは数字だけ。
            数字は、数値にも文字列にもなる。UserInputを作るときに、Numberで数値に変換する。⇒計算時の型定義にも引っかからない。
            ⇒空欄可能・数字限定・0が残る問題も解決
  ⇒採用：解決策４。４案中ですべての条件を満たし、コードの修正も単純なため。
6/23
- 入力欄のマイナス表示の制限
    ⇒inputへ min="0"を追加して解決。
6/25
- string化に伴う型エラー
    stateをstringにしたため、weight単体は文字列になる。weightだけ料金計算にも使うが、
    この際に生の値「weight」が使われていた。
    getPriceはnumberを引数に求めるため、sortと表示で型エラーが発生。
    ⇒変換済みのinput.weight(Number()済み)を渡して解決。
    「生の入力(string)」と「変換後(number)」を区別して使い分ける。

    ⇒定形や定形外への最小サイズの追加の必要（第二段階）
    ⇒入力がない時は結果を出さないようにする必要

- 厚み(thickness)の絞り込みの実装
    nullの時はどんな厚さでもOK⇒nullの時は残す(true)
    ⇒数値input.thickness<=maxThicknessの時は残す
    (method.maxThickness===null||input.thickness<=method.maxThickness)⇒()で囲むことで優先順位の問題を解決。
    「厚さ制限がない送り方または厚さ制限以下なら残す」
- 絞り込みロジックの完成
    厚み(数値・null)対応・サイズ・重さ・追跡・信書の全条件正しく動作。
    ⇒第一段階の絞り込みロジックが完成。

6/26
- 送り方一覧の表示方法。
    初期画面下部に一覧で表示する。⇒ユーザーが一覧で確認できる（探索性）。
    ⇒条件を入力することで、一覧から絞り込んでいく。⇒絞り込みの可視化。
    ⇒未入力と０を区別する必要がある。
    ⇒０を未入力とみなす。⇒郵便の絞り込みにおいては、サイズ0cmや重さ0gは存在しないため。
    ☆懸念点⇒実際は定形などには最小制限がある。0cmで絞り込まなくてユーザーは混乱しない？
    （今後改善）

- 未入力と0の区別
    数値条件を「0なら絞らない」形に変更。
    (input.length===0||input.length<=method.maxLength)の形。
    厚みは0とnull両方の場合も絞らないように実装
    (input.thickness===0||method.maxThickness===null||input.thickness<=method.maxThickness)
    未入力時は全件表示。条件入力で絞り込まれる動作を実装。

- 送り方詳細情報カードの実装
    true/falseの表示の仕方⇒三項演算子「?  :」trueの時は?へ、falseの時は:へ
    {method.hasTracking?"あり":"なし"}の形で実装。
    
    ☆補償は有無だけでなく補償金額も記載したい。。。
6/27
- 金額等データの確認
    レタパのstampOkについて⇒旧料額レターパックへと不足額の切手を貼付しての差出ができるが、可にするか不可か。。。
    （6/29追記）⇒切手で料金を払える（切手貼付）かの意味に限定

- 厚さでの料金体系実装
    ゆうパケットは厚さで料金が決まる⇒weightPriceTableとthicknessPriceTableの二つの料金テーブルを実装

- こわれもの等ができるのはゆうパックだけ⇒でも必要なら絞り込みしてほしい。。。
- 入力が間違っているときのエラーメッセージ表示したい。。。（優先度低）
- 速さの指標明確化
    6/29「最速・準速・普通・遅い」→「最速」＝そのまま最速便（速達・レタパプラス）　「準速」＝土日祝配達あり
    「普通」＝特定記録等、土日祝配達なし、普通郵便よりは早い「遅い」＝普通郵便⇒場所によるが２・３日かかる、郵便量が多いとさらに遅れる可能性あり
- 荷物系（ゆうメール・ゆうパック・ゆうパケット・クリックポスト）⇒信書不可
7月上旬
- テスト設計・実施
    14件（正常系・異常系・境界値）を実施。13件合格。
    全角数字の入力で絞り込みが動作しない不具合を発見（詳細はtest-plan.md）。
    暫定対応として「半角数字で入力」の注記を追加。恒久対応は公開後に実施予定。
- 用語の選定
    「発送」は商取引色が強いため「送り方」を採用（判断の詳細はdesign.md）。
    アプリ名を「郵便・送り方ガイド」に確定。リポジトリ名はyubin-guide。
- README作成・ドキュメント整理
    誤字修正・重複の一本化（スコープ外はrequirementsに集約）。
7/14
- Vercelデプロイ・公開
    https://yubin-guide.vercel.app/
    ビルド時にShippingMethodの未使用importエラーが発生(TS6196)。
    ローカルでは通るがVercelの厳格なビルドで検出された。
    ⇒今後実装予定があるため、コメントアウトで解決。
    第一段階（絞り込み・料金計算・8種データ・テスト・ドキュメント）を公開階
7/17
- index.htmlのタイトルをpostal-app⇒「郵便・送り方ガイド」に修正
    (Viteのデフォルトが残っていたため)
