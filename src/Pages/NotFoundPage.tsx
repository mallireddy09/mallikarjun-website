import { useEffect } from "react";
import { Link } from "react-router-dom";
import styled from "styled-components";
import { PROFILE } from "../data/profile";

export default function NotFoundPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = `Page not found | ${PROFILE.name}`;
    return () => { document.title = previousTitle; };
  }, []);
  return <NotFoundStyled>
    <h1>Page not found</h1>
    <p>This address is not part of the portfolio. It may have moved or been mistyped.</p>
    <Link to="/">Back to the portfolio</Link>
  </NotFoundStyled>;
}

const NotFoundStyled = styled.section`
  display: grid; place-content: center; gap: 1rem; min-height: 100vh; min-height: 100dvh; padding: 2rem; text-align: center;
  h1 { font-size: clamp(2rem, 6vw, 3rem); }
  p { max-width: 40ch; margin: 0 auto; }
  a { justify-self: center; display: inline-flex; align-items: center; min-height: 44px; padding: .6rem 1.4rem; border-radius: 50px; background: var(--cta-background); color: #fff; font-weight: 700; }
  a:hover, a:focus-visible { background: var(--cta-background-hover); }
`;
