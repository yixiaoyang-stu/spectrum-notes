import React from 'react';
import {createRoot} from 'react-dom/client';
import Desk from './desk';
import './globals.css';
createRoot(document.querySelector('#root')!).render(<Desk/>)
