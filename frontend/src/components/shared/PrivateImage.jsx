import { useState, useEffect } from 'react';
import { filesAPI } from '../../lib/api';

// For photos that need a login, like dispute evidence. A normal <img> can't send the token
export const PrivateImage = ({ path, alt, className }) => {
    const [src, setSrc] = useState(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let url;
        let ignore = false;
        filesAPI.get(path).then(
            blob => {
                if (ignore) return;
                url = URL.createObjectURL(blob);
                setSrc(url);
            },
            () => !ignore && setFailed(true)
        );
        return () => {
            ignore = true;
            if (url) URL.revokeObjectURL(url);
        };
    }, [path]);

    if (failed) return <p className="text-sm text-gray-500">Photo could not be loaded</p>;
    if (!src) return <div className={`bg-gray-100 animate-pulse ${className}`} />;
    return <a href={src} target="_blank" rel="noreferrer"><img src={src} alt={alt} className={className} /></a>;
};
