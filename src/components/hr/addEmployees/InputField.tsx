import React from 'react';

type InputType = 'text' | 'number' | 'email' | 'phone';

interface InputFieldProps {
  placeholder?: string;
  inputRef: React.RefObject<HTMLInputElement>;
  inputType: InputType;
}

const InputField: React.FC<InputFieldProps> = ({ placeholder, inputRef, inputType }) => {
  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (inputType === 'number' || inputType === 'phone') {
      // Allow: backspace, delete, tab, escape, enter, decimal point
      if (['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', '.'].indexOf(event.key) !== -1 ||
         // Allow: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
        (event.ctrlKey === true && ['a', 'c', 'v', 'x'].indexOf(event.key.toLowerCase()) !== -1) ||
         // Allow: home, end, left, right
        ['Home', 'End', 'ArrowLeft', 'ArrowRight'].indexOf(event.key) !== -1) {
        // let it happen, don't do anything
        return;
      }
      // Ensure that it is a number and stop the keypress
      if (!/[0-9]/.test(event.key)) {
        event.preventDefault();
      }
    }
  };

  const handleInput = (event: React.FormEvent<HTMLInputElement>) => {
    const input = event.target as HTMLInputElement;
    if (inputType === 'number') {
      input.value = input.value.replace(/[^0-9]/g, '');
    } else if (inputType === 'phone') {
      input.value = input.value.replace(/[^0-9+\-() ]/g, '');
    }
  };

  const getInputType = () => {
    switch (inputType) {
      case 'email':
        return 'email';
      case 'number':
        return 'text'; // We use 'text' to allow for custom number validation
      case 'phone':
        return 'tel';
      default:
        return 'text';
    }
  };

  return (
    <input
      type={getInputType()}
      className="w-full p-2 border border-gray-300 rounded"
      placeholder={placeholder}
      ref={inputRef}
      onKeyDown={handleKeyDown}
      onInput={handleInput}
    />
  );
};

export default InputField;