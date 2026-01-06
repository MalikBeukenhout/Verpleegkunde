//* here you can add your own route
//* return an object with the success key set to true if the user is allowed to access the route
//* return an object with the redirect key set to the path you want to redirect the user to if you want to redirect the user to a different page
//* return nothing if the user is not allowed to access the route and it will be send back to its previous page
//* if you dont add your page in here it will allow the user to access the page
import notify from "src/_components/notify";
import { apiRequest, apiRequestReponse } from "./serverRequest";

const defaultAdminCheck = (session: Record<string, any>) => {
  if (!session?.admin) { // not an admin
    notify.error('middleware.notAdmin')
    return
  } else if (session?.email && session?.provider) { // logged in and is a admin 
    return { success: true }; 
  } else { // not logged in
    // notify.error('middleware.notLoggedIn')
    return { redirect: '/login' };
  }
}

// @ts-ignore // we use ts-ignore because we dont use the searcParams in the example and this will cause a bundle error
export default async function middlewareHandler({ location, searchParams, session }: { location: string, searchParams: Record<string, any>, session: Record<string, any> }) {
  switch (location) {
    case '/dashboard':
      if (session?.admin) { 
        notify.error('middleware.onlyUsers')
        return 
      } // page not made for admins

      if (session?.email && session?.provider && session?.groupId) { // logged in and in a group 
        return { success: true }; 

      } else if (session?.email && session?.provider) { // logged in but not in a group
        notify.error('middleware.notInGroup')
        return { redirect: '/joinGroup' }

      } else { // not logged in
        // notify.error('middleware.notLoggedIn')
        return { redirect: '/login' };
      }

    case '/admin':
      return defaultAdminCheck(session)

    case '/addTask':
      return defaultAdminCheck(session)

    case '/joinGroup':
      if (session?.groupId) { // already in a group 
        notify.error('middleware.alreadyInGroup')
        return 
      }
      if (session?.admin) { return } // page not made for admins
      if (session?.email && session?.provider) { return { success: true }; } // logged in but not in a group
      else { return { redirect: '/login' }; } // not logged in

    case '/task':
      
      if (session?.admin) { return } // page not made for admins
      if (!searchParams?.taskId) { return } // if no taskId is provided
      if (session?.email && session?.provider && session?.groupId) {
        // if the user is logged in and has a groupId and taskId we go check if the taskId is linked to a task and if it is linked to the groupId
        const response = await apiRequest({ name: 'canAccessTask', data: { taskId: searchParams?.taskId } }) as apiRequestReponse
        if (response.status === 'success') { return { success: true }; } 
        else { return }

      } else if (session?.email && session?.provider) { // logged in but not in a group
        notify.error('middleware.notInGroup')
        return { redirect: '/joinGroup' }
        
      } else { // not logged in
        // notify.error('middleware.notLoggedIn')
        return { redirect: '/login' };
      }

    default:
      return { success: true };
  }
}