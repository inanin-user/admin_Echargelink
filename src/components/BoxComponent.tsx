import React from 'react'

const BoxComponent = ({children}: {children: React.ReactNode}) => {
  return (
    <div className="p-4 md:p-8 bg-white rounded-lg mt-8">
        {children}
    </div>
  )
}

export default BoxComponent