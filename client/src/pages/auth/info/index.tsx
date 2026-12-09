// imports
import Logo from '../../../components/common/Logo';

// Types

/** Sets value type of the auth kind */
export interface InfoProps {
  authKind: number;
}

/** Contains the info/ad about the application and authentication in it.  */
export default function Info({ authKind }: InfoProps) {
  return (
    <div className="bg-linear-135 from-blue-950/95 via-slate-950/95 to-blue-950/95 text-white">
      <div className="h-full lg:grid lg:h-170">
        <div>
          {/* logo and title */}
          <Logo />

          {/* paragraphs */}
          <div className="space-y-2">
            <p className="font-display text-2xl font-bold">
              {authKind === 0
                ? 'Connect, publish, and collaborate seamlessly.'
                : 'Join thousands of people around the world.'}
            </p>
            <p className="text-outline">
              {authKind === 0
                ? 'High-performance, modern social networking created to connect ' +
                  'with and meet people around the world.'
                : 'Create your profile, publish rich media, and build your ' +
                  'social graph with verified peers.'}
            </p>
          </div>
        </div>

        {/* Image */}
        <img
          src="https://images.unsplash.com/photo-1633422424846-f4fbdb443613?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
          alt="Blue image connection"
          className="mt-8 mb-6 rounded-2xl border border-outline/15"
        />

        {/* info footer */}
        <div className="space-y-2 text-gray-400">
          <div className="h-0.5 w-full bg-outline/15"></div>
          <div className="mx-auto max-w-200 md:px-8 lg:px-3">
            <ul className="flex justify-between gap-x-5 text-sm">
              <li className="flex items-baseline gap-x-1.5">
                <div className="aspect-square w-2 rounded-full bg-green-400"></div>
                <span>Secure Authentication</span>
              </li>
              <li>Google OAuth 2.0 Certified</li>
              <li>
                {authKind === 0 ? 'Rate limited Protected' : 'GDPR Compliant'}
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
