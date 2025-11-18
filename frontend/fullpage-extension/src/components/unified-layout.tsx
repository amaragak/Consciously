import Header from './header/Header';
import Footer from './footer/Footer';
import { UserDataProvider,  } from '../context/user-data-context';
import { CentralContent } from './central-content';
import BreakLibraryDrawer from './break-library/BreakLibraryDrawer';

// Dummy variable to control animation style
const shouldDoBigWelcome = false;

export default function UnifiedLayout() {
  return (
    <UserDataProvider>
      <div className="min-h-screen w-full text-white flex flex-col relative overflow-hidden">
        <Header />

        {/* Central Content */}
        <CentralContent shouldDoBigWelcome={shouldDoBigWelcome} />

        {/* Footer - Always rendered, never re-rendered */}
        <Footer shouldDoBigWelcome={shouldDoBigWelcome} />

        {/* Break Library Drawer - Slides in from left */}
        <BreakLibraryDrawer />
      </div>
    </UserDataProvider>
  );
}
