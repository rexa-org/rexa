import ReactDOM from 'react-dom/client';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { DarkModeProvider } from './context/DarkModeContext';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
    <ErrorBoundary>
        <DarkModeProvider>
            <App />
        </DarkModeProvider>
    </ErrorBoundary>
);
