import { useDarkMode } from '../context/DarkModeContext';
import { FiMoon, FiSun } from 'react-icons/fi';

export const DarkModeToggle = () => {
    const { isDarkMode, toggleDarkMode } = useDarkMode();

    return (
        <button
            type="button"
            onClick={toggleDarkMode}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
            aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
            {isDarkMode ? <FiSun className="w-5 h-5 text-yellow-300" /> : <FiMoon className="w-5 h-5 text-gray-700" />}
        </button>
    );
};
