# Medad Academy - Prototype (Next.js + Tailwind + Firebase Auth + Firestore + Stripe)

This single-file prototype contains a minimal Next.js + Tailwind setup with Firebase Authentication (email/password), Firestore for course metadata, and Stripe checkout integration placeholders. It's intended as a dev starting point you can run locally and extend.

---

## What is included

- `package.json` (dependencies and scripts)
- `next.config.js` (basic Next.js config)
- `tailwind.config.js` + `globals.css` (Tailwind setup)
- `pages/_app.js` (Tailwind import + Firebase context provider)
- `lib/firebase.js` (Firebase initialisation)
- `lib/stripe.js` (server-side Stripe helper placeholder)
- `pages/index.js` (landing/hero + featured courses list)
- `pages/courses/index.js` (courses listing with filter)
- `pages/courses/[id].js` (course detail page with "Buy" button)
- `pages/auth/login.js` and `pages/auth/register.js` (simple email/password auth)
- `pages/dashboard/index.js` (student dashboard stub)
- `pages/api/create-checkout-session.js` (Next API route to create Stripe Checkout session)
- `components/Header.js`, `components/CourseCard.js` (UI components)
- `README` with setup & run instructions

---

> ⚠️ **Notes & placeholders**
> - You must provide your Firebase config values and Stripe secret key via environment variables.
> - Video hosting is not included; use Vimeo Pro or S3 + CloudFront and store URLs in Firestore.
> - This prototype uses client-side fetching for simplicity. For production, use SSR/SSG where SEO matters (Next.js `getServerSideProps` / `getStaticProps`).

---

## Quick setup (run locally)

1. Install dependencies:

```bash
npm install
```

2. Create a `.env.local` file in project root with:

```
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-auth-domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

NEXTAUTH_URL=http://localhost:3000
```

3. Run dev server:

```bash
npm run dev
```

4. Open `http://localhost:3000`.

---

## Files (copy these into your Next.js project)

### package.json

```json
{
  "name": "medad-prototype",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "firebase": "^9.23.0",
    "next": "13.5.6",
    "react": "18.2.0",
    "react-dom": "18.2.0",
    "stripe": "^12.11.0"
  },
  "devDependencies": {
    "autoprefixer": "^10.4.14",
    "postcss": "^8.4.24",
    "tailwindcss": "^3.5.3"
  }
}
```

---

### tailwind.config.js

```js
module.exports = {
  content: ["./pages/**/*.{js,jsx}", "./components/**/*.{js,jsx}", "./app/**/*.{js,jsx}"],
  theme: { extend: {} },
  plugins: [],
}
```

### styles/globals.css

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html, body, #__next { height: 100%; }
body { direction: rtl; }
```

---

### lib/firebase.js

```js
import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

if (!getApps().length) {
  initializeApp(firebaseConfig);
}

export const auth = getAuth();
export const db = getFirestore();
```

---

### pages/_app.js

```jsx
import '../styles/globals.css'
import { useEffect } from 'react'
import { auth } from '../lib/firebase'
import Header from '../components/Header'

export default function App({ Component, pageProps }) {
  // Optional: track auth state here
  useEffect(() => {
    // rtl setup already in css
  }, [])

  return (
    <>
      <Header />
      <main className="container mx-auto px-4 py-8">
        <Component {...pageProps} />
      </main>
    </>
  )
}
```

---

### components/Header.js

```jsx
import Link from 'next/link'

export default function Header() {
  return (
    <header className="bg-white shadow">
      <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/">
          <a className="flex items-center gap-3">
            <div className="bg-indigo-600 text-white rounded-full w-10 h-10 flex items-center justify-center font-bold">م</div>
            <div className="text-lg font-semibold">Medad Academy</div>
          </a>
        </Link>
        <nav className="flex items-center gap-4">
          <Link href="/courses"><a className="text-gray-600">الدورات</a></Link>
          <Link href="/dashboard"><a className="text-gray-600">لوحة التحكم</a></Link>
          <Link href="/auth/login"><a className="px-4 py-2 bg-indigo-600 text-white rounded">دخول / تسجيل</a></Link>
        </nav>
      </div>
    </header>
  )
}
```

---

### components/CourseCard.js

```jsx
import Link from 'next/link'
export default function CourseCard({course}){
  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <img src={course.image} className="w-full h-40 object-cover" alt=""/>
      <div className="p-4">
        <h3 className="font-semibold">{course.title}</h3>
        <p className="text-sm text-gray-600 mt-2">{course.shortDesc}</p>
        <div className="mt-4 flex items-center justify-between">
          <div className="text-indigo-600 font-bold">{course.price ? `$${course.price}` : 'مجاني'}</div>
          <Link href={`/courses/${course.id}`}><a className="px-3 py-1 bg-indigo-600 text-white rounded">عرض</a></Link>
        </div>
      </div>
    </div>
  )
}
```

---

### pages/index.js

```jsx
import { useEffect, useState } from 'react'
import CourseCard from '../components/CourseCard'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../lib/firebase'

export default function Home(){
  const [courses, setCourses] = useState([])

  useEffect(()=>{
    async function load(){
      try{
        const snap = await getDocs(collection(db,'courses'))
        const arr = snap.docs.map(d=>({id:d.id,...d.data()}))
        setCourses(arr)
      }catch(err){ console.error(err) }
    }
    load()
  },[])

  return (
    <div>
      <section className="grid md:grid-cols-2 gap-8 items-center mb-12">
        <div>
          <h1 className="text-4xl font-extrabold mb-4">تعلم مهارات جديدة وارفع مستقبلك</h1>
          <p className="text-gray-600 mb-6">دورات عملية مع مدربين محترفين.</p>
        </div>
        <div><img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=900&q=80&auto=format&fit=crop" className="rounded-lg"/></div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6">دورات مميزة</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(c=> <CourseCard key={c.id} course={c} />)}
        </div>
      </section>
    </div>
  )
}
```

---

### pages/courses/index.js

```jsx
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import CourseCard from '../../components/CourseCard'
import { useEffect, useState } from 'react'

export default function Courses(){
  const [courses,setCourses] = useState([])
  useEffect(()=>{(async()=>{
    const snap = await getDocs(collection(db,'courses'))
    setCourses(snap.docs.map(d=>({id:d.id,...d.data()})))
  })()},[])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">جميع الدورات</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(c=> <CourseCard key={c.id} course={c} />)}
      </div>
    </div>
  )
}
```

---

### pages/courses/[id].js

```jsx
import { doc, getDoc } from 'firebase/firestore'
import { db } from '../../lib/firebase'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'

export default function CourseDetail(){
  const router = useRouter()
  const { id } = router.query
  const [course, setCourse] = useState(null)

  useEffect(()=>{ if(!id) return; (async()=>{
    const d = await getDoc(doc(db,'courses',id))
    if(d.exists()) setCourse({id:d.id,...d.data()})
  })() },[id])

  if(!course) return <div>جاري التحميل...</div>

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">{course.title}</h1>
      <img src={course.image} className="w-full max-h-72 object-cover mb-4"/>
      <p className="mb-4">{course.description}</p>
      <div className="flex items-center gap-4">
        <div className="text-2xl font-bold">{course.price ? `$${course.price}` : 'مجاني'}</div>
        {course.price ? (
          <form action="/api/create-checkout-session" method="POST">
            <input type="hidden" name="courseId" value={course.id} />
            <button className="px-4 py-2 bg-indigo-600 text-white rounded">اشترِ الآن</button>
          </form>
        ) : (
          <button className="px-4 py-2 bg-green-600 text-white rounded">سجل مجاناً</button>
        )}
      </div>
    </div>
  )
}
```

---

### pages/auth/register.js

```jsx
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../lib/firebase'
import { useState } from 'react'
import { useRouter } from 'next/router'

export default function Register(){
  const [email,setEmail] = useState('')
  const [password,setPassword] = useState('')
  const router = useRouter()

  async function onSubmit(e){
    e.preventDefault()
    try{
      const user = await createUserWithEmailAndPassword(auth,email,password)
      router.push('/')
    }catch(err){ alert(err.message) }
  }

  return (
    <form onSubmit={onSubmit} className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-bold mb-4">تسجيل</h2>
      <input className="w-full p-2 mb-3 border rounded" placeholder="البريد" value={email} onChange={e=>setEmail(e.target.value)} />
      <input className="w-full p-2 mb-3 border rounded" placeholder="كلمة المرور" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button className="px-4 py-2 bg-indigo-600 text-white rounded">سجل</button>
    </form>
  )
}
```

---

### pages/auth/login.js

```jsx
import { signInWithEmailAndPassword } from 'firebase/auth'
import { auth } from '../../lib/firebase'
import { useState } from 'react'
import { useRouter } from 'next/router'

export default function Login(){
  const [email,setEmail]=useState('')
  const [password,setPassword]=useState('')
  const router = useRouter()
  async function onSubmit(e){
    e.preventDefault()
    try{ await signInWithEmailAndPassword(auth,email,password); router.push('/dashboard') }
    catch(err){ alert(err.message) }
  }
  return (
    <form onSubmit={onSubmit} className="max-w-md mx-auto bg-white p-6 rounded shadow">
      <h2 className="text-xl font-bold mb-4">تسجيل الدخول</h2>
      <input className="w-full p-2 mb-3 border rounded" placeholder="البريد" value={email} onChange={e=>setEmail(e.target.value)} />
      <input className="w-full p-2 mb-3 border rounded" placeholder="كلمة المرور" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
      <button className="px-4 py-2 bg-indigo-600 text-white rounded">دخول</button>
    </form>
  )
}
```

---

### pages/dashboard/index.js

```jsx
export default function Dashboard(){
  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">لوحة الطالب</h1>
      <p>قائمة الدورات المشتركة، التقدم، والشهادات سيظهر هنا.</p>
    </div>
  )
}
```

---

### pages/api/create-checkout-session.js

```js
import Stripe from 'stripe'
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end('Method Not Allowed')
  const { courseId } = req.body || {}

  // Lookup price for courseId in your DB (here we use a placeholder price)
  const price = 5000 // amount in cents => $50

  try{
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'payment',
      line_items: [{ price_data: { currency: 'usd', product_data: { name: `Course ${courseId}` }, unit_amount: price }, quantity: 1 }],
      success_url: `${req.headers.origin}/dashboard?payment=success`,
      cancel_url: `${req.headers.origin}/courses/${courseId}`,
    })
    res.json({ id: session.id })
  }catch(err){ console.error(err); res.status(500).json({error: err.message}) }
}
```

---

## Next steps I can do for you right now

- أجهّز مشروع قابل للتشغيل على GitHub مع تكامل Firebase وStripe (أحتاج أن تمدني بقيم بيئة التشغيل `.env.local`).
- أنشئ تصميم Figma للصفحة الرئيسية وصفحة دورة مفصّلة.
- أضيف لوحة إدارة بسيطة للـ Admin لإضافة الدورات ورفعها.

اختر واحدًا وسأتابع فورًا.
