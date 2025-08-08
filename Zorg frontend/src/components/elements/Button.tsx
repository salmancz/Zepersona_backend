import { FC, ReactElement, MouseEvent } from 'react';
import { cva, VariantProps } from 'class-variance-authority';
import { cn } from '@/utils/cn';

const buttonStyles = cva(
	'font-medium focus:outline-none transition-colors duration-200 flex items-center justify-center',
	{
		variants: {
			variant: {
				primary:
					'bg-primary-yellow text-neutral-black hover:bg-primary-yellow/90 focus:ring-4 focus:ring-primary-yellow/50',
				secondary:
					'bg-primary-coral text-white hover:bg-primary-coral/90 focus:ring-4 focus:ring-primary-coral/50',
				outline:
					'border-2 border-neutral-light text-neutral-black hover:bg-neutral-light/20 focus:ring-4 focus:ring-neutral-light/30',
			},
			size: {
				small: 'text-paragraph px-4 py-2 h-10',
				medium: 'text-paragraph px-6 py-3 h-input',
				large: 'text-subheading px-8 py-4 h-16',
			},
			fullWidth: {
				true: 'w-full',
				false: 'min-w-button-md',
			},
			rounded: {
				true: 'rounded-card',
				false: 'rounded-none',
			},
			disabled: {
				true: 'cursor-not-allowed opacity-70 hover:bg-opacity-100',
			},
		},
		defaultVariants: {
			variant: 'primary',
			size: 'medium',
			rounded: true,
		},
	}
);

interface Props extends VariantProps<typeof buttonStyles> {
	text: string;
	Icon?: ReactElement | string;
	iconPosition?: 'before' | 'after';
	iconClassName?: string;
	className?: string;
	onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
	type?: 'button' | 'submit' | 'reset';
}

const Button: FC<Props> = ({
	text,
	variant,
	size,
	fullWidth,
	rounded,
	disabled,
	Icon,
	iconPosition = 'before',
	iconClassName,
	className,
	onClick,
	type = 'button',
}) => {
	const generatedClassName = buttonStyles({
		variant,
		size,
		fullWidth,
		rounded,
		disabled,
	});

	const finalClassName = cn(generatedClassName, className);

	const renderIcon = () => {
		if (!Icon) return null;

		return typeof Icon === 'string' ? (
			<img src={Icon} className={cn('w-5 h-5', iconClassName)} alt='icon' />
		) : (
			<span className={cn('inline-block', iconClassName)}>{Icon}</span>
		);
	};

	return (
		<button
			type={type}
			className={finalClassName}
			onClick={onClick}
			disabled={!!disabled}
		>
			{iconPosition === 'before' && renderIcon()}
			<span
				className={cn({
					'ml-2': Icon && iconPosition === 'before',
					'mr-2': Icon && iconPosition === 'after',
				})}
			>
				{text}
			</span>
			{iconPosition === 'after' && renderIcon()}
		</button>
	);
};

export default Button;
