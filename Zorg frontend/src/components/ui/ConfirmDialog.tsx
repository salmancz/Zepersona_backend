import React from 'react';

interface ConfirmDialogProps {
	isOpen: boolean;
	title?: string;
	message: string;
	confirmText?: string;
	cancelText?: string;
	onConfirm: () => void;
	onCancel: () => void;
}

const ConfirmDialog: React.FC<ConfirmDialogProps> = ({
	isOpen,
	title = 'Are you sure?',
	message,
	confirmText = 'Yes',
	cancelText = 'Cancel',
	onConfirm,
	onCancel,
}) => {
	if (!isOpen) return null;

	return (
		<div className='fixed inset-0 z-50 flex items-center justify-center bg-gray-900 bg-opacity-50'>
			<div className='bg-white rounded-lg shadow-lg max-w-sm w-full p-6'>
				<h2 className='text-lg font-semibold mb-4'>{title}</h2>
				<p className='text-gray-700 mb-6'>{message}</p>
				<div className='flex justify-end space-x-3'>
					<button
						onClick={onCancel}
						className='px-4 py-2 rounded-md border border-gray-300 hover:bg-gray-100'
					>
						{cancelText}
					</button>
					<button
						onClick={onConfirm}
						className='px-4 py-2 rounded-md bg-red-500 text-white hover:bg-red-600'
					>
						{confirmText}
					</button>
				</div>
			</div>
		</div>
	);
};

export default ConfirmDialog;
