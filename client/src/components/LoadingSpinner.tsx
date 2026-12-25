export const LoadingSpinner = () => {
    return (
        <div className="flex flex-col items-center justify-center min-h-[40vh] gap-3">
            <div className="h-10 w-10 rounded-full border-2 border-[#00274d]/15 border-t-[#00274d] animate-spin" />
            <p className="text-sm text-[#2e5a7a]">Loading</p>
        </div>
    );
};
