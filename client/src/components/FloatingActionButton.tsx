import { IconType } from 'react-icons';

interface FloatingActionButtonProps {
    onClick: () => void;
    Icon: IconType;
    label: string;
}

export const FloatingActionButton = ({ onClick, Icon, label }: FloatingActionButtonProps) => {
    return (
        <button
            onClick={onClick}
            className="fixed bottom-24 sm:bottom-8 right-4 sm:right-8 z-30 flex items-center gap-2 px-4 sm:px-5 py-3
                bg-[#00274d] text-white rounded-full shadow-lg"
            aria-label={label}
        >
            <Icon className="w-5 h-5" />
            <span className="hidden sm:inline font-medium text-sm">{label}</span>
        </button>
    );
};
