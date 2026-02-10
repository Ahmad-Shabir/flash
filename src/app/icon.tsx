import { ImageResponse } from 'next/og';

export const runtime = 'edge';

export const size = {
  width: 32,
  height: 32,
};
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          fontSize: 24,
          background: '#4681C4',
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          borderRadius: 6,
        }}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 2a5.3 5.3 0 0 1 5.3 5.3c0 1.8-1.2 3.8-2.8 4.7A5.2 5.2 0 0 1 12 13a5.2 5.2 0 0 1-2.5-1 5.3 5.3 0 0 1-2.8-4.7A5.3 5.3 0 0 1 12 2Z" />
          <path d="M12 13v1" />
          <path d="M12 18v2" />
          <path d="M15 12.3a4.5 4.5 0 0 1 0 5.4" />
          <path d="M9 12.3a4.5 4.5 0 0 0 0 5.4" />
          <path d="m16.5 10.7-1-.7" />
          <path d="m7.5 10.7 1-.7" />
          <path d="m19.5 14-1-.7" />
          <path d="m4.5 14 1-.7" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
