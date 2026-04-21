import React from 'react'
import Header from '../Common/Header'
import Footer from '../Common/Footer'
import { Outlet } from 'react-router-dom'

import Chatbot from '../Common/Chatbot'

const UserLayout = () => {
  return (
    <>
    <Header/>
    <main>
      <Outlet/>
    </main>
    <Footer/>
    <Chatbot/>
    </>
  )
}

export default UserLayout
