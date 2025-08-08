import NotFoundImage from '../../assets/NotFound.gif';

const NotFound = () => {
  return (
    <div className='w-full h-screen flex justify-center items-center'>
      <div className='flex flex-col items-center'>
        <img src={NotFoundImage} alt="Page Not Found" className='mb-6'/>
        <h2 className='text-2xl font-medium text-gray-700'>
          Oops! Page Not Found
        </h2>
      </div>
    </div>
  );
};

export default NotFound;
