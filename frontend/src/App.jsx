import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { Suspense, lazy, useEffect, useRef } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Home from "./components/Home";
import RouterError from "./components/RouterError";

// Every page after Home is code-split. Previously all six pages plus framer-motion
// shipped in one 410 kB bundle that every visitor downloaded up front, even to
// read the Home page. Now each route is fetched on first navigation and cached by
// the browser afterwards, which is what shrinks the initial payload (LCP/TTFB).
const Features = lazy(() => import("./components/Features"));
const About = lazy(() => import("./components/About"));
const Blog = lazy(() => import("./components/Blog"));
const ContactUs = lazy(() => import("./components/ContactUs"));

// Neutral placeholder for the few ms a lazy chunk takes to arrive. It reserves a
// full-height column inside the same scroll container so the surrounding layout
// does not jump, and it is not styled like a page so it never flashes content.
function RouteFallback() {
  return (
    <div
      className="w-full flex-1 min-h-[60vh]"
      role="status"
      aria-live="polite"
      aria-label="Loading page"
    />
  );
}

// Every page renders inside the same scrollable <main>, which lives outside
// <Routes> so it never unmounts between navigations. Without this, whatever
// scroll position you left a page at (e.g. scrolled to the bottom of Home)
// carries over to the next page you visit. Jumping it back to the top on
// every route change is what makes each page "start at the beginning".
function ScrollToTop({ containerRef }) {
  const { pathname } = useLocation();

  useEffect(() => {
    containerRef.current?.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, containerRef]);

  return null;
}

function App() {
  const mainRef = useRef(null);

  return (
    <Router>
      <div className="h-dvh overflow-hidden flex flex-col bg-white text-gray-900">
        <Header />
        <ScrollToTop containerRef={mainRef} />
        <main
          ref={mainRef}
          className="w-full h-dvh overflow-x-hidden overflow-y-auto scrollbar-none flex flex-col items-center z-20"
        >
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/features" element={<Features />} />
              <Route path="/about" element={<About />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/contact_us" element={<ContactUs />} />
              <Route path="/*" element={<RouterError />} />
            </Routes>
          </Suspense>
          <Footer />
        </main>
      </div>
    </Router>
  );
}

export default App;
