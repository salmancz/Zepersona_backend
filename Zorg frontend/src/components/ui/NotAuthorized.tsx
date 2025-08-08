import { useNavigate } from 'react-router-dom';
import NotAuthorizedImage from '../../assets/NotAuthorized.gif';

const NotAuthorized = () => {
  const navigate = useNavigate();
  return (
    <div className='flex flex-col items-center justify-center min-h-screen bg-gray-100 p-4'>
      <div className='max-w-md w-full bg-white p-8 rounded-xl shadow-md'>
        <img
          src={NotAuthorizedImage}
          alt='Not Authorized'
          className='w-32 mx-auto mb-6'
        />

        <h2 className='text-center text-2xl font-semibold mb-4'>
          Access Denied
        </h2>
        <p className='text-center text-gray-600 mb-8'>
          Sorry, you are not authorized to view this page. Please check your
          permissions or contact your administrator.
        </p>

        <div className='flex justify-center'>
          <button
            onClick={() => navigate(-1)}
            className='bg-blue-600 text-white py-2 px-6 rounded-full hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition duration-200'
          >
            Go BACK
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotAuthorized;
