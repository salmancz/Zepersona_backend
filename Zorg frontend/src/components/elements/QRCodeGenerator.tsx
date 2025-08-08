import React, { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface QRCodeGeneratorProps {
	userId: string;
	size?: number;
	className?: string;
	showTitle?: boolean;
	title?: string;
}

const QRCodeGenerator: React.FC<QRCodeGeneratorProps> = ({
	userId,
	size = 120,
	className = '',
	showTitle = true,
	title = '',
}) => {
	const canvasRef = useRef<HTMLCanvasElement>(null);

	useEffect(() => {
		if (!canvasRef.current || !userId) return;

		const baseUrl = import.meta.env.VITE_BASE_URL;
		const qrUrl = `${baseUrl}/persona/${userId}`;

		const generateQR = async () => {
			try {
				await QRCode.toCanvas(canvasRef.current!, qrUrl, {
					width: size,
					margin: 2,
					color: {
						dark: '#000000',
						light: '#FFFFFF',
					},
				});
			} catch (error) {
				console.error('Error generating QR code:', error);
			}
		};

		generateQR();
	}, [userId, size]);

	if (!userId) {
		return (
			<div
				className={`flex flex-col items-center justify-center bg-gray-200 rounded p-4 ${className}`}
				style={{ width: size, height: size }}
			>
				<span className='text-gray-500 text-xs text-center'>No User ID</span>
			</div>
		);
	}

	return (
		<div className={`inline-flex flex-col items-center ${className}`}>
			{showTitle && (
				<h4 className='text-sm font-medium text-gray-700 mb-2 text-center'>
					{title}
				</h4>
			)}
			<div className='border border-gray-300 rounded-lg p-1 bg-white shadow-sm'>
				<canvas ref={canvasRef} className='block' />
			</div>
		</div>
	);
};

export default QRCodeGenerator;
