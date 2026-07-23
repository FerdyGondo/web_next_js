import "./join.css"

export default async function Join() {
  return (
    <main id="purchase-page">
      <div className="coupon-code-sec">
        {/* <div className="join"> */}
        <label className="label">
          <span className="label-text">現在お持ちのポイント残高:</span>
          <span className="label-text-alt">1935.97PT</span>
        </label>

        <div className="coupon-input-sec">
          <input
            className="input input-bordered join-item"
            placeholder="クーポンコードを入力"
          />
          <button className="btn join-item rounded-r-full">適用する</button>

          <button className="btn-reset">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* <label className="label">
            <span className="label-text-alt">
              Bottom Left label
            </span>
            <span className="label-text-alt">
              Bottom Right label
            </span>
          </label> */}
        {/* </div> */}
      </div>

      <div className="card-sec">
        {/* bonus event */}
        {/* $100 */}
        <div className="card glass">
          <div className="card-body">
            <h2 className="card-title">50ポイント ($100)</h2>

            <div className="card-actions space-between">
              <button className="btn btn-primary">ご購入</button>
            </div>
          </div>
        </div>

        {/* $200 */}
        <div className="card glass">
          <div className="card-body">
            <h2 className="card-title">110ポイント ($200)</h2>

            <p>
              <span className="frame-left"></span>
              <b className="bonus-pt-sec">
                <span>
                  10<i>ポイントお得！</i>
                </span>
              </b>
              <span className="frame-right"></span>
            </p>

            <div className="card-actions space-between">
              <button className="btn btn-primary">ご購入</button>

              <span className="additional-info">
                通常ボーナス<br></br>
                2700円相当
              </span>
            </div>
          </div>
        </div>

        {/* $300 */}
        <div className="card glass bonus-plan">
          <div className="card-body">
            <h2 className="card-title">148ポイント ($300)</h2>

            <p>
              <span className="frame-left"></span>
              <b className="bonus-pt-sec">
                <span>
                  26<i>ポイントお得！</i>
                </span>
                <del> 通常 20ポイント </del>
              </b>
              <span className="frame-right"></span>
            </p>

            <div className="card-actions space-between">
              <button className="btn btn-primary">ご購入</button>

              <span className="additional-info">
                通常より6PT お得<br></br>
                7000円相当
              </span>
            </div>
          </div>
        </div>

        {/* $500 */}
        <div className="card glass bonus-plan">
          <div className="card-body">
            <h2 className="card-title">303ポイント ($500)</h2>

            <p>
              <span className="frame-left"></span>
              <b className="bonus-pt-sec">
                <span>
                  44<i>ポイントお得！</i>
                </span>
                <del> 通常 35ポイント </del>
              </b>
              <span className="frame-right"></span>
            </p>

            <div className="card-actions space-between">
              <button className="btn btn-primary">ご購入</button>

              <span className="additional-info">
                通常より9PT お得<br></br>
                11,900円相当
              </span>
            </div>
          </div>
        </div>

        {/* $1,000 */}
        <div className="card glass bonus-plan">
          <div className="card-body">
            <h2 className="card-title">618ポイント ($1,000)</h2>

            <p>
              <span className="frame-left"></span>
              <b className="bonus-pt-sec">
                <span>
                  106<i>ポイントお得！</i>
                </span>
                <del> 通常 88ポイント </del>
              </b>
              <span className="frame-right"></span>
            </p>

            <div className="card-actions space-between">
              <button className="btn btn-primary">ご購入</button>

              <span className="additional-info">
                通常より18PT お得<br></br>
                28,600円相当
              </span>
            </div>
          </div>
        </div>

        {/* $2,000 */}
        <div className="card glass bonus-plan">
          <div className="card-body">
            <h2 className="card-title">1,266ポイント ($2,000)</h2>

            <p>
              <span className="frame-left"></span>
              <b className="bonus-pt-sec">
                <span>
                  250<i>ポイントお得！</i>
                </span>
                <del> 通常 180ポイント </del>
              </b>
              <span className="frame-right"></span>
            </p>

            <div className="card-actions space-between">
              <button className="btn btn-primary">ご購入</button>

              <span className="additional-info">
                通常より70PT お得<br></br>
                67,500円相当
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="notice-sec">
        <p>ポイントの購入ができない場合：</p>

        <ul>
          <li>
            カードの限度額が上限に達している場合がございます。
            <br />
            別のカードをご利用になるか、カード会社にお問い合わせ下さい。
          </li>
          <li>
            不正防止のためシステムストップがかかっている場合がございます。
            <br />
            決済については
            <a
              href="https://service.allbrightinformation.com/d2pass_m/inquiry/"
              target="_blank"
            >
              こちら
            </a>
            よりお問い合わせ下さい。
          </li>
        </ul>
      </div>
    </main>
  )
}
