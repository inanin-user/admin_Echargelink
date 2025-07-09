export type ColorKeys = 'None' | 'Dark' | 'Red' | 'Yellow' | 'Green' | 'Blue' | 'Purple';

export const colorStyle: Record<ColorKeys, string> = {
    None: '',
    Dark: 'bg-black/30',
    Red: 'bg-red-500/30',
    Yellow: 'bg-yellow-500/30',
    Green: 'bg-green-500/30',
    Blue: 'text-[#071952] bg-[#088395]/30',
    Purple: 'bg-purple-500/30'
};
