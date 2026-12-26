import AppRoutes from './routes/AppRoutes';
import { usePWA } from './hooks/usePWA';

function App() {
  usePWA();
  return <AppRoutes />;
}


export default App;
