export const formatExpiry = (value?: string) => {
    if (!value) return 'No expiry';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return 'No expiry';
    return date.toLocaleDateString();
};

export const formatPoints = (points: number) => `${points} pts`;
