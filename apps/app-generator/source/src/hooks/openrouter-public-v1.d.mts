export function readPublicKey(storage?: Storage): string;
export function savePublicKey(value: string, storage?: Storage): void;
export function generatePublic(args: {system:string;history:{role:string;content:string}[];prompt:string;consent:boolean;mode:string}, deps?: {storage?:Storage;request?:typeof fetch}): Promise<string>;
