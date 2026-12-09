// Imports
import { useState } from 'react';
import Info from './info';
import Form from './form';

/** Authentication log in or log out page */
export default function Authentication() {
  // State hook for authentication type: 0 for signin, and 1 for register
  const [authKind, setAuthKind] = useState(0);

  return (
    <main>
      <div className="main-container mx-auto max-w-7xl overflow-hidden *:p-8 lg:grid lg:min-h-180 lg:grid-cols-[40%_60%]">
        {/* Info section */}
        <Info authKind={authKind} />

        {/* Form section */}
        <Form kindState={[authKind, setAuthKind]} />
      </div>
    </main>
  );
}
