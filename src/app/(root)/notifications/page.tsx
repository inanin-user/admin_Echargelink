import NotificationComponent from '@/components/notifications/NotificationComponent'
import React from 'react'
import { getSession } from '@/lib/session'
import { IronSession } from 'iron-session';
import { SessionData } from '../../../../types/session';

const page = async () => {
  const session = await getSession() as IronSession<SessionData>;

  // console.log(session)
  return (
    <div className="gap-8 bg-gray-25 p-8 xl:py-12">
      <NotificationComponent id={session.user ? session.user.id : ""}/>
    </div>
  )
}

export default page