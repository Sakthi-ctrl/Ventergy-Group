export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="contact">
          <p>
            <strong>Contact</strong>{" "}
            <a href="mailto:ventergy@jacoby-group.com">
              ventergy@jacoby-group.com
            </a>
          </p>
          <ul className="footer-socials" aria-label="Social channels">
            <li aria-label="LinkedIn">
              <span aria-hidden="true">in</span>
            </li>
            <li aria-label="YouTube">
              <span className="youtube-icon" aria-hidden="true" />
            </li>
            <li aria-label="Instagram">
              <span className="instagram-icon" aria-hidden="true" />
            </li>
            <li aria-label="X">
              <span aria-hidden="true">𝕏</span>
            </li>
          </ul>
        </div>
        <small>© Ventergy Group. All rights reserved.</small>
      </div>
    </footer>
  );
}
