import { useEffect, useState } from 'react'
import milleImage from './assets/mille.jpg'
import croissantImage from './assets/croissant.jpg'
import macaronImage from './assets/macaron.jpg'
import tartImage from './assets/tart.jpg'
import operaImage from './assets/opera.jpg'
import cremeImage from './assets/creme.jpg'
import coffeeImage from './assets/coffee.jpg'
import latteImage from './assets/latte.jpg'
import vanillaLatteImage from './assets/vanilla-latte.jpg'
import americanoImage from './assets/americano.jpg'
import roseTeaImage from './assets/tea.jpg'
import earlGreyImage from './assets/earl.jpg'
import montBlancImage from './assets/mont.jpg'
import blossomLatteImage from './assets/blossom.jpg'
import './App.css'

type Screen = 'welcome' | 'menu' | 'detail' | 'cart' | 'payment' | 'complete'
type Category = 'Patisserie' | 'Coffee' | 'Tea' | 'Seasonal'

type Product = {
  id: string
  name: string
  kr: string
  price: number
  category: Category
  desc: string
  img: string
}

type CartItem = Product & {
  key: number
  quantity: number
  options: string
  unitPrice: number
}

const products: Product[] = [
  { id:'mille', name:'Mille-feuille', kr:'밀푀유', price:11500, category:'Patisserie', desc:'바닐라 크림과 바삭한 페이스트리를 겹겹이 쌓은 시그니처 디저트', img:milleImage },
  { id:'croissant', name:'Croissant', kr:'크루아상', price:6500, category:'Patisserie', desc:'버터의 풍미와 결이 살아 있는 클래식 프렌치 크루아상', img:croissantImage },
  { id:'macaron', name:'Macaron', kr:'마카롱', price:4200, category:'Patisserie', desc:'파스텔 톤의 다양한 맛을 담은 프랑스식 마카롱', img:macaronImage },
  { id:'tart', name:'Fruit Tart', kr:'프루츠 타르트', price:9800, category:'Patisserie', desc:'신선한 제철 과일과 부드러운 커스터드가 어우러진 타르트', img:tartImage },
  { id:'opera', name:'Opera Cake', kr:'오페라 케이크', price:10500, category:'Patisserie', desc:'커피 크림과 초콜릿의 섬세한 층을 담은 클래식 케이크', img:operaImage },
  { id:'creme', name:'Creme Brulee', kr:'크렘 브륄레', price:8900, category:'Patisserie', desc:'바삭한 캐러멜 표면과 부드러운 바닐라 커스터드의 조화', img:cremeImage },
  { id:'coffee', name:'Cafe Creme', kr:'카페 크렘', price:6500, category:'Coffee', desc:'에스프레소와 따뜻한 우유가 어우러진 부드러운 대표 커피', img:coffeeImage },
  { id:'latte', name:'Cafe Latte', kr:'카페 라떼', price:5800, category:'Coffee', desc:'깊은 에스프레소에 부드러운 우유 거품을 올린 라떼', img:latteImage },
  { id:'vanilla', name:'Vanilla Latte', kr:'바닐라 라떼', price:6800, category:'Coffee', desc:'은은한 바닐라 향이 느껴지는 달콤하고 부드러운 라떼', img:vanillaLatteImage },
  { id:'americano', name:'Americano', kr:'아메리카노', price:5000, category:'Coffee', desc:'깊고 깔끔한 풍미를 살린 클래식 아메리카노', img:americanoImage },
  { id:'tea', name:'Rose Tea', kr:'로즈 티', price:7200, category:'Tea', desc:'로즈 향과 꽃잎이 어우러진 우아한 티 포트 세트', img:roseTeaImage },
  { id:'earl', name:'Earl Grey', kr:'얼그레이', price:7000, category:'Tea', desc:'베르가못 향이 특징인 클래식한 홍차', img:earlGreyImage },
  { id:'mont', name:'Mont Blanc', kr:'몽블랑', price:11200, category:'Seasonal', desc:'밤 크림과 풍성한 결이 어우러진 가을과 겨울의 디저트', img:montBlancImage },
  { id:'blossom', name:'Cherry Blossom Latte', kr:'체리 블라썸 라떼', price:7000, category:'Seasonal', desc:'연분홍 꽃향과 부드러운 우유가 어우러진 봄 시즌 라떼', img:blossomLatteImage },
]

const money = (n: number) => `₩${n.toLocaleString('ko-KR')}`
const marketSymbols = [
  { symbol: 'AAPL', name: 'Apple Inc.' },
  { symbol: 'MSFT', name: 'Microsoft Corp.' },
] as const

type FinnhubQuote = {
  c: number
  d: number
  dp: number
  pc: number
}

function isFinnhubQuote(value: unknown): value is FinnhubQuote {
  if (typeof value !== 'object' || value === null) return false
  const quote = value as Record<string, unknown>
  return ['c', 'd', 'dp', 'pc'].every(key =>
    typeof quote[key] === 'number' && Number.isFinite(quote[key]),
  ) && typeof quote.c === 'number' && quote.c > 0
}

function MarketToday() {
  const apiKey = import.meta.env.VITE_FINNHUB_API_KEY?.trim()
  const [quotes, setQuotes] = useState<Record<string, FinnhubQuote>>({})
  const [loading, setLoading] = useState(Boolean(apiKey))
  const [error, setError] = useState(apiKey ? '' : 'Finnhub API 키를 찾을 수 없습니다. .env.local 설정을 확인해 주세요.')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    if (!apiKey) return

    const controller = new AbortController()
    const loadQuotes = async () => {
      try {
        const results = await Promise.all(marketSymbols.map(async ({ symbol }) => {
          const response = await fetch(
            `https://finnhub.io/api/v1/quote?symbol=${symbol}&token=${encodeURIComponent(apiKey)}`,
            { signal: controller.signal },
          )
          if (!response.ok) {
            throw new Error(`${symbol} 주가 조회에 실패했습니다. (HTTP ${response.status})`)
          }
          const payload: unknown = await response.json()
          if (!isFinnhubQuote(payload)) {
            throw new Error(`${symbol} 주가 데이터 형식이 올바르지 않습니다.`)
          }
          return [symbol, payload] as const
        }))
        setQuotes(Object.fromEntries(results))
      } catch (caught) {
        if (!controller.signal.aborted) {
          setError(caught instanceof Error ? caught.message : '주가 정보를 불러오지 못했습니다.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    void loadQuotes()
    return () => controller.abort()
  }, [apiKey, refreshKey])

  const formatUsd = (value: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value)

  return (
    <section className="market-today" aria-labelledby="market-title">
      <div className="market-heading">
        <div>
          <span className="market-kicker">A LITTLE LOOK AT THE MARKET</span>
          <h2 id="market-title">Market Today</h2>
        </div>
        <button
          className="market-refresh"
          type="button"
          aria-label="주가 새로고침"
          disabled={loading || !apiKey}
          onClick={() => {
            setLoading(true)
            setError('')
            setRefreshKey(key => key + 1)
          }}
        >
          ↻
        </button>
      </div>
      {error ? (
        <p className="market-message market-error" role="alert">{error}</p>
      ) : loading ? (
        <p className="market-message" role="status">오늘의 주가를 불러오는 중입니다...</p>
      ) : (
        <div className="market-quotes">
          {marketSymbols.map(({ symbol, name }) => {
            const quote = quotes[symbol]
            const isUp = quote.d >= 0
            return (
              <article className="market-quote" key={symbol}>
                <div className="market-company">
                  <strong>{symbol}</strong>
                  <span>{name}</span>
                </div>
                <div className="market-price">
                  <strong>{formatUsd(quote.c)}</strong>
                  <span className={isUp ? 'market-change up' : 'market-change down'}>
                    {isUp ? '+' : ''}{formatUsd(quote.d)} ({isUp ? '+' : ''}{quote.dp.toFixed(2)}%)
                  </span>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className={compact ? 'mini-brand' : 'main-mark'}>
      {compact ? (
        <>
          <strong>MAISON DE LUNE</strong>
          <span>✦ FRENCH PATISSERIE ✦</span>
        </>
      ) : (
        <>
          <div className="brand-row"><span className="symbol">☾ ✦ ☽</span></div>
          <div className="brand-name">MAISON DE LUNE</div>
          <p className="brand-sub">A LITTLE TASTE OF PARIS</p>
        </>
      )}
    </div>
  )
}

function App() {
  const [screen, setScreen] = useState<Screen>('welcome')
  const [category, setCategory] = useState<Category>('Patisserie')
  const [selected, setSelected] = useState<Product>(products[0])
  const [quantity, setQuantity] = useState(1)
  const [temperature, setTemperature] = useState<'HOT' | 'ICE'>('HOT')
  const [size, setSize] = useState<'BASIC' | 'LARGE'>('BASIC')
  const [cart, setCart] = useState<CartItem[]>([])
  const [payment, setPayment] = useState('CARD')

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0)
  const isDrink = selected.category === 'Coffee' || selected.category === 'Tea'
  const detailPrice = selected.price + (isDrink && size === 'LARGE' ? 1000 : 0)

  const goBack = () => {
    if (screen === 'detail') setScreen('menu')
    else if (screen === 'cart') setScreen('menu')
    else if (screen === 'payment') setScreen('cart')
  }

  const openDetail = (product: Product) => {
    setSelected(product)
    setQuantity(1)
    setTemperature('HOT')
    setSize('BASIC')
    setScreen('detail')
  }

  const addToCart = () => {
    const options = isDrink ? `${temperature} / ${size === 'BASIC' ? 'Basic' : 'Large'}` : '기본'
    setCart(items => [...items, { ...selected, key: Date.now(), quantity, options, unitPrice: detailPrice }])
    setScreen('cart')
  }

  const restart = () => {
    setCart([])
    setCategory('Patisserie')
    setScreen('welcome')
  }

  const Header = ({ title, subtitle, step }: { title: string; subtitle: string; step: number }) => (
    <header className="topbar">
      <BrandMark compact />
      <div className="top-title">
        <h2>{title}</h2>
        <p>{subtitle}</p>
        <div className="progress">{[1,2,3,4].map(n => <span key={n} className={n <= step ? 'active' : ''} />)}</div>
      </div>
      <div className="top-actions">
        <button className="icon-btn" aria-label="뒤로" onClick={goBack}>‹</button>
        <button className="icon-btn" aria-label="홈" onClick={() => setScreen('welcome')}>⌂</button>
      </div>
    </header>
  )

  const Frame = () => <div className="frame" aria-hidden="true" />

  if (screen === 'welcome') {
    return (
      <main className="kiosk welcome">
        <Frame />
        <div className="welcome-inner">
          <BrandMark />
          <div className="gold-line" />
          <h1>당신의 일상에 작은 파리를 선물합니다.</h1>
          <p className="welcome-copy">프랑스 전통 파티스리와 특별한 커피가 만나는 곳,<br />MAISON DE LUNE의 품격 있는 시간을 만나보세요.</p>
          <button className="primary" onClick={() => setScreen('menu')}>주문 시작하기</button>
        </div>
      </main>
    )
  }

  if (screen === 'menu') {
    const tabs: [Category, string, string][] = [
      ['Patisserie','PATISSERIE','디저트'],
      ['Coffee','COFFEE','커피'],
      ['Tea','TEA','티'],
      ['Seasonal','SEASONAL','시즌 메뉴'],
    ]
    const list = products.filter(p => p.category === category)
    return (
      <main className="kiosk menu-screen">
        <Frame />
        <Header title="DISCOVER OUR MENU" subtitle="프랑스의 풍미를 담은 특별한 순간을 만나보세요." step={1} />
        <section className="menu-body">
          <nav className="tabs">
            {tabs.map(([key,en,kr]) => (
              <button key={key} className={`tab ${category === key ? 'active' : ''}`} onClick={() => setCategory(key)}>
                <small>{en}</small><span>{kr}</span>
              </button>
            ))}
          </nav>
          <div className="product-grid">
            {list.map(product => (
              <button className="product-card" key={product.id} onClick={() => openDetail(product)}>
                <img src={product.img} alt={product.kr} />
                <div className="card-info">
                  <h3>{product.name}</h3><span className="kr">{product.kr}</span>
                  <p>{product.desc}</p><span className="price">{money(product.price)}</span>
                </div>
              </button>
            ))}
          </div>
          <MarketToday />
          <div className="menu-footer">
            <button className="back-btn" onClick={() => setScreen('welcome')}>‹ 처음 화면으로</button>
            <button className="cart-btn" onClick={() => setScreen('cart')}>장바구니 보기 <span className="cart-count">{cartCount}</span></button>
          </div>
        </section>
      </main>
    )
  }

  if (screen === 'detail') {
    return (
      <main className="kiosk detail-screen">
        <Frame />
        <Header title="MENU DETAILS" subtitle="선택하신 메뉴의 옵션을 확인해 주세요." step={2} />
        <section className="detail-body">
          <div className="detail-photo"><img src={selected.img} alt={selected.kr} /></div>
          <div className="detail-panel">
            <h1>{selected.name}</h1><span className="kr-name">{selected.kr}</span>
            <p className="description">{selected.desc}</p>
            {isDrink && (
              <>
                <div className="option-section"><h3>온도 선택</h3><div className="options">
                  {(['HOT','ICE'] as const).map(v => <button key={v} className={`option ${temperature === v ? 'active' : ''}`} onClick={() => setTemperature(v)}>{v}</button>)}
                </div></div>
                <div className="option-section"><h3>사이즈</h3><div className="options">
                  {(['BASIC','LARGE'] as const).map(v => <button key={v} className={`option ${size === v ? 'active' : ''}`} onClick={() => setSize(v)}>{v === 'BASIC' ? 'Basic' : 'Large'}</button>)}
                </div></div>
              </>
            )}
            <div className="option-section"><h3>수량</h3><div className="quantity">
              <button onClick={() => setQuantity(n => Math.max(1,n-1))}>−</button><span>{quantity}</span><button onClick={() => setQuantity(n => n+1)}>＋</button>
            </div></div>
            <div className="detail-footer">
              <button className="back-btn" onClick={() => setScreen('menu')}>‹ 메뉴로 돌아가기</button>
              <div><span className="detail-total">{money(detailPrice * quantity)}</span><button className="primary detail-add" onClick={addToCart}>장바구니 담기</button></div>
            </div>
          </div>
        </section>
      </main>
    )
  }

  if (screen === 'cart' || screen === 'payment') {
    const isPayment = screen === 'payment'
    return (
      <main className="kiosk cart-screen">
        <Frame />
        <Header title={isPayment ? 'PAYMENT' : 'YOUR CART'} subtitle={isPayment ? '결제 방법을 선택하고 최종 주문을 확인해 주세요.' : '선택하신 메뉴와 주문 금액을 확인해 주세요.'} step={isPayment ? 4 : 3} />
        <section className="cart-body">
          <div className="cart-list">
            {cart.length ? cart.map((item,index) => (
              <article className="cart-item" key={item.key}>
                <img src={item.img} alt={item.kr} />
                <div><h3>{item.name} <span>{item.kr}</span></h3><p>{item.options}{isPayment ? ` · 수량 ${item.quantity}` : ''}</p><strong>{money(isPayment ? item.unitPrice*item.quantity : item.unitPrice)}</strong></div>
                {!isPayment && <div className="item-controls"><div className="quantity">
                  <button onClick={() => setCart(items => items.map((i,n) => n === index ? {...i, quantity:Math.max(1,i.quantity-1)} : i))}>−</button><span>{item.quantity}</span>
                  <button onClick={() => setCart(items => items.map((i,n) => n === index ? {...i, quantity:i.quantity+1} : i))}>＋</button>
                </div><button className="remove" onClick={() => setCart(items => items.filter((_,n) => n !== index))}>삭제</button></div>}
              </article>
            )) : <div className="empty-cart">장바구니가 비어 있습니다.</div>}
          </div>
          <aside className="summary">
            {isPayment ? (
              <>
                <h3>결제 수단</h3>
                <div className="payment-options">{[['CARD','카드'],['MOBILE','모바일'],['COUPON','쿠폰']].map(([key,label]) =>
                  <button key={key} className={`option ${payment === key ? 'active' : ''}`} onClick={() => setPayment(key)}>{label}</button>)}</div>
                <div className="summary-row summary-total"><span>최종 결제금액</span><strong>{money(total)}</strong></div>
                <button className="primary summary-pay" onClick={() => setScreen('complete')}>결제 완료</button>
                <button className="back-btn summary-back" onClick={() => setScreen('cart')}>‹ 장바구니로 돌아가기</button>
              </>
            ) : (
              <>
                <h3>ORDER SUMMARY</h3><div className="summary-row"><span>주문 금액</span><span>{money(total)}</span></div>
                <div className="summary-row"><span>부가세</span><span>포함</span></div>
                <div className="summary-row summary-total"><span>합계</span><strong>{money(total)}</strong></div>
                <button className="primary summary-pay" disabled={!cart.length} onClick={() => setScreen('payment')}>결제하기</button>
                <button className="back-btn summary-back" onClick={() => setScreen('menu')}>‹ 메뉴 계속 선택하기</button>
              </>
            )}
          </aside>
        </section>
      </main>
    )
  }

  const orderNo = `ML-${100 + Math.floor(Math.random()*900)}`
  return (
    <main className="kiosk complete">
      <Frame />
      <div className="complete-inner">
        <div className="brand-row"><span className="symbol">☾ ✦ ☽</span></div>
        <div className="complete-name">MAISON DE LUNE</div>
        <h1>MERCI BEAUCOUP!</h1>
        <p>주문이 정상적으로 완료되었습니다.<br />정성껏 준비해 드리겠습니다.</p>
        <div className="order-no">주문 번호 <strong>{orderNo}</strong></div><br />
        <button className="primary" onClick={restart}>처음 화면으로 돌아가기</button>
      </div>
    </main>
  )
}

export default App
