import { Link } from 'react-router-dom';

export const NotFound = () => {
    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4">
            <div className="max-w-md w-full text-center bg-white dark:bg-gray-800 border border-[#d6e8f5] dark:border-gray-700 rounded-2xl p-8">
                <p className="text-sm font-medium text-[#00b9f1] mb-2">404</p>
                <h1 className="text-2xl font-semibold text-[#00274d] dark:text-white mb-3">
                    This page is not available
                </h1>
                <p className="text-sm text-[#2e5a7a] dark:text-slate-400 mb-6">
                    The address may be mistyped, or the listing may have been removed.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    <Link
                        to="/"
                        className="inline-flex justify-center px-5 py-2.5 rounded-full bg-[#00274d] text-white text-sm font-medium"
                    >
                        Home
                    </Link>
                    <Link
                        to="/marketplace"
                        className="inline-flex justify-center px-5 py-2.5 rounded-full border border-[#d6e8f5] text-[#00274d] dark:text-white text-sm font-medium"
                    >
                        Marketplace
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default NotFound;
