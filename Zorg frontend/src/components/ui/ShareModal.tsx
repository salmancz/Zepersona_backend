import React, { useState } from 'react';

interface ShareModalProps {
	isOpen: boolean;
	onClose: () => void;
	shareUrl: string;
}

const ShareModal: React.FC<ShareModalProps> = ({
	isOpen,
	onClose,
	shareUrl,
}) => {
	const [copied, setCopied] = useState(false);

	const handleCopy = async () => {
		try {
			await navigator.clipboard.writeText(shareUrl);
			setCopied(true);
			setTimeout(() => setCopied(false), 2000); // Reset copied state after 2 seconds
		} catch (err) {
			console.error('Failed to copy:', err);
		}
	};

	if (!isOpen) return null;

	return (
		<div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50'>
			<div className='bg-white rounded-lg p-6 w-full max-w-md'>
				<div className='flex justify-between items-center mb-4'>
					<h3 className='text-lg font-semibold text-gray-900'>Share Profile</h3>
					<button
						onClick={onClose}
						className='text-gray-500 hover:text-gray-700'
					>
						✕
					</button>
				</div>
				<div className='flex items-center gap-2 mb-4'>
					<input
						type='text'
						value={shareUrl}
						readOnly
						className='flex-1 p-2 border rounded-lg bg-gray-50 text-gray-600'
					/>
					<button
						onClick={handleCopy}
						className='bg-yellow-400 hover:bg-yellow-500 text-black px-4 py-2 rounded-lg font-medium transition-colors'
					>
						{copied ? 'Copied!' : 'Copy'}
					</button>
				</div>
			</div>
		</div>
	);
};

export default ShareModal;
