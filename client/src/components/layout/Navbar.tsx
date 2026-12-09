/**
 * Navbar Layout: contains logo, search, bar, and avatar. Some of them shows
 * according to the route.
 */
export default function Navbar() {
  return (
    <header className="flex items-center justify-between p-5 pb-0">
      <div className="flex h-8 items-center gap-x-2">
        <span>Logo</span>
        <h1>NetworkConnection</h1>
      </div>
      <a href="#">
        <i>skip</i>
      </a>
    </header>
  );
}
