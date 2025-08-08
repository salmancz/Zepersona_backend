import React from 'react';

interface RangeSelectorProps {
	options: number[];
	selectedValue: number | null;
	onSelect: (value: number) => void;
	labels: { [key: number]: string };
}

const RangeSelector: React.FC<RangeSelectorProps> = ({
	options,
	selectedValue,
	onSelect,
	labels,
}) => {
	// Generate colors from red to green with specific colors
	const getColor = (index: number, total: number) => {
		// Define the base colors
		const redColor = [243, 0, 0]; // #F30000
		const greenColor = [19, 172, 42]; // #13AC2A

		const ratio = index / (total - 1);

		// Calculate the base color
		const red = Math.round(redColor[0] * (1 - ratio) + greenColor[0] * ratio);
		const green = Math.round(redColor[1] * (1 - ratio) + greenColor[1] * ratio);
		const blue = Math.round(redColor[2] * (1 - ratio) + greenColor[2] * ratio);

		// Make 2nd, 3rd, and 4th circles (indices 1, 2, 3) slightly lighter
		if (index >= 1 && index <= 3) {
			// Add some white to make it lighter (increase towards 255)
			const lightenFactor = 0.3; // 30% lighter
			const lighterRed = Math.min(255, red + (255 - red) * lightenFactor);
			const lighterGreen = Math.min(255, green + (255 - green) * lightenFactor);
			const lighterBlue = Math.min(255, blue + (255 - blue) * lightenFactor);

			return `rgb(${Math.round(lighterRed)}, ${Math.round(
				lighterGreen,
			)}, ${Math.round(lighterBlue)})`;
		}

		return `rgb(${red}, ${green}, ${blue})`;
	};

	// Define circle sizes based on position
	const getCircleSize = (index: number, total: number) => {
		if (index === 0 || index === total - 1) {
			// First and last circles - largest
			return {
				circle: 'w-10 h-10 sm:w-14 sm:h-14',
				dot: 'w-4 h-4 sm:w-6 sm:h-6',
				innerDot: 'w-1.5 h-1.5 sm:w-2 sm:h-2',
			};
		} else if (index === 1 || index === total - 2) {
			// Second and fourth circles - medium
			return {
				circle: 'w-8 h-8 sm:w-12 sm:h-12',
				dot: 'w-3 h-3 sm:w-4 sm:h-4',
				innerDot: 'w-1 h-1 sm:w-1.5 sm:h-1.5',
			};
		} else {
			// Middle circle - smallest
			return {
				circle: 'w-7 h-7 sm:w-10 sm:h-10',
				dot: 'w-2 h-2 sm:w-3 sm:h-3',
				innerDot: 'w-0.5 h-0.5 sm:w-1 sm:h-1',
			};
		}
	};

	return (
		<div className='flex flex-col'>
			{/* Circles Row with labels on sides */}
			<div className='flex items-center justify-start space-x-2 sm:space-x-6'>
				{/* Disagree label on the left */}
				<div className='text-xs sm:text-sm font-bold text-red-600 flex-shrink-0'>
					{labels[options[0]]}
				</div>

				{/* Circles container */}
				<div className='relative flex items-center justify-start space-x-3 sm:space-x-8'>
					{options.map((value, index) => {
						const isSelected = selectedValue === value;
						const color = getColor(index, options.length);
						const sizes = getCircleSize(index, options.length);

						return (
							<div
								key={value}
								className='relative z-10 flex flex-col items-center flex-shrink-0'
							>
								<button
									onClick={() => onSelect(value)}
									className={`${
										sizes.circle
									} rounded-full border-2 sm:border-4 transition-all duration-300 hover:scale-110 flex items-center justify-center ${
										isSelected
											? 'shadow-xl sm:shadow-2xl scale-110 ring-2 sm:ring-4 ring-blue-200'
											: 'bg-white hover:shadow-lg'
									}`}
									style={{
										borderColor: color,
										backgroundColor: isSelected
											? color.replace('rgb(', 'rgba(').replace(')', ', 0.8)')
											: 'white',
									}}
									title={labels[value]}
								>
									{isSelected && (
										<svg
											className='w-4 h-4 sm:w-6 sm:h-6 text-white'
											fill='currentColor'
											viewBox='0 0 20 20'
											xmlns='http://www.w3.org/2000/svg'
										>
											<path
												fillRule='evenodd'
												d='M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z'
												clipRule='evenodd'
											/>
										</svg>
									)}
								</button>
							</div>
						);
					})}
				</div>

				{/* Agree label on the right */}
				<div className='text-xs sm:text-sm font-bold text-green-600 flex-shrink-0'>
					{labels[options[options.length - 1]]}
				</div>
			</div>
		</div>
	);
};

export default RangeSelector;
