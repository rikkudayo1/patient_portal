import { Home, CalendarMonth, Person, Task } from '@mui/icons-material'
import Link from 'next/link';
const BottomNav = () => {
  return (
    <div className="absolute bottom-0 w-full bg-background font-roboto shadow-xl">
      <div className='flex justify-between items-center p-5 ml-3 mr-3'>
        <Link className='flex flex-col justify-center items-center' href={""}>
          <Home className='text-muted-foreground' />
          <h1 className='text-muted-foreground'>Home</h1>
        </Link>
        <Link className='flex flex-col justify-center items-center' href={""}>
          <CalendarMonth className='text-muted-foreground' />
          <h1 className='text-muted-foreground'>Appointments</h1>
        </Link>
        <Link className='flex flex-col justify-center items-center' href={""}>
          <Task className='text-muted-foreground' />
          <h1 className='text-muted-foreground'>Results</h1>
        </Link>
        <Link className='flex flex-col justify-center items-center' href={""}>
          <Person className='text-muted-foreground' />
          <h1 className='text-muted-foreground'>Profile</h1>
        </Link>
      </div>
    </div>
  )
}

export default BottomNav