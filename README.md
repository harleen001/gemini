# Gemini Frontend Clone

A modern conversational AI chat application built with Next.js, featuring OTP-based authentication, real-time messaging simulation, and a sleek user interface inspired by Google's Gemini AI.

## 🚀 Live Demo

[View Live Application](https://geminiharleen.vercel.app)

## ✨ Features

- **OTP Authentication**: Secure phone number verification with country code selection
- **Real-time Chat Simulation**: AI responses with typing indicators and realistic delays
- **Responsive Design**: Mobile-first approach with adaptive layouts
- **Dark Mode Support**: System-aware theme switching
- **Image Upload**: Support for image sharing in conversations
- **Infinite Scroll**: Load older messages seamlessly
- **Message Management**: Copy, delete, and manage chat history
- **Keyboard Shortcuts**: Enhanced accessibility and navigation
- **State Persistence**: Data persists across browser sessions

## 🛠️ Setup and Installation

### Prerequisites

- Node.js 18+ 
- npm or yarn package manager

### Installation Steps

1. **Clone the repository**
   \`\`\`bash
   git clone https://github.com/yourusername/gemini-frontend-clone.git
   cd gemini-frontend-clone
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   # or
   yarn install
   \`\`\`

3. **Run the development server**
   \`\`\`bash
   npm run dev
   # or
   yarn dev
   \`\`\`

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Build for Production

\`\`\`bash
npm run build
npm start
\`\`\`

## 📁 Project Structure

\`\`\`
├── app/                          # Next.js App Router
│   ├── auth/                     # Authentication pages
│   │   └── page.tsx             # OTP login/signup page
│   ├── dashboard/               # Main chat dashboard
│   │   └── page.tsx             # Chat interface and sidebar
│   ├── globals.css              # Global styles and design tokens
│   ├── layout.tsx               # Root layout with providers
│   └── page.tsx                 # Landing page with auth routing
│
├── components/                   # Reusable UI components
│   ├── auth/                    # Authentication components
│   │   ├── phone-input.tsx      # Country selection and phone input
│   │   └── otp-input.tsx        # 6-digit OTP verification
│   ├── chat/                    # Chat interface components
│   │   ├── chat-interface.tsx   # Main chat container with infinite scroll
│   │   ├── chat-header.tsx      # Chat header with actions
│   │   ├── message-bubble.tsx   # Individual message display
│   │   ├── message-input.tsx    # Message composition with image upload
│   │   └── message-skeleton.tsx # Loading states for messages
│   ├── dashboard/               # Dashboard layout components
│   │   ├── sidebar.tsx          # Chatroom list and navigation
│   │   ├── mobile-sidebar.tsx   # Mobile-responsive sidebar
│   │   ├── new-chat-dialog.tsx  # Create new chatroom modal
│   │   └── empty-state.tsx      # Empty state when no chats exist
│   ├── ui/                      # shadcn/ui component library
│   │   ├── button.tsx           # Button variants and styles
│   │   ├── input.tsx            # Form input components
│   │   ├── textarea.tsx         # Multi-line text input
│   │   ├── card.tsx             # Card container components
│   │   ├── dialog.tsx           # Modal dialog components
│   │   ├── skeleton.tsx         # Loading skeleton components
│   │   └── ...                  # Additional UI primitives
│   └── theme-provider.tsx       # Dark/light mode provider
│
├── lib/                         # Utility functions and stores
│   ├── auth-store.ts            # Authentication state management
│   ├── chat-store.ts            # Chatroom state management
│   ├── message-store.ts         # Message state and AI simulation
│   ├── countries.ts             # Country data and OTP simulation
│   └── utils.ts                 # Utility functions (cn, etc.)
│
└── hooks/                       # Custom React hooks
    ├── use-mobile.tsx           # Mobile device detection
    └── use-toast.ts             # Toast notification system
\`\`\`

## 🔧 Technical Implementation

### Throttling Implementation

**AI Response Throttling** (`lib/message-store.ts`):
- Simulates realistic AI thinking time using dynamic delays
- Base delay of 1500ms + complexity multiplier based on message length
- Formula: `baseTime + (messageLength/50 * 1000) + random(1000)`
- Shows typing indicator during delay period
- Implements loading states with skeleton messages

\`\`\`typescript
const baseTime = 1500
const complexityMultiplier = Math.min(userMessage.length / 50, 3)
const thinkingTime = baseTime + complexityMultiplier * 1000 + Math.random() * 1000
\`\`\`

### Pagination Implementation

**Client-side Message Pagination** (`components/chat/chat-interface.tsx`):
- Displays 20 messages per page using `slice(0, page * 20)`
- Implements reverse pagination for chat history (older messages loaded on scroll to top)
- State management with `page` counter and `hasMoreMessages` flag
- Loading states with skeleton components during pagination

\`\`\`typescript
const displayedMessages = messages.slice(0, page * 20)
const hasMoreMessages = messages.length > displayedMessages.length
\`\`\`

### Infinite Scroll Implementation

**Reverse Infinite Scroll** (`components/chat/chat-interface.tsx`):
- Detects scroll position near top (`scrollTop < 100`)
- Automatically loads older messages when scrolling up
- Prevents duplicate loading with `isLoadingOlderMessages` flag
- Maintains scroll position after loading new content
- Implements "scroll to bottom" button for UX

\`\`\`typescript
const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
  const scrollElement = event.currentTarget
  const isNearTop = scrollElement.scrollTop < 100
  
  if (isNearTop && hasMoreMessages && !isLoadingOlderMessages) {
    setIsLoadingOlderMessages(true)
    setTimeout(() => {
      setPage(prev => prev + 1)
      setIsLoadingOlderMessages(false)
    }, 500)
  }
}
\`\`\`

### Form Validation Implementation

**React Hook Form + Zod Integration** (`components/auth/phone-input.tsx`):
- Schema-based validation using Zod for type safety
- Real-time validation with `mode: "onChange"`
- Custom validation rules (phone number format, country selection)
- Error state management with proper error messages

\`\`\`typescript
const phoneSchema = z.object({
  countryCode: z.string().min(1, "Please select a country"),
  phone: z.string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^\d+$/, "Phone number must contain only digits"),
})
\`\`\`

**OTP Input Validation** (`components/auth/otp-input.tsx`):
- Auto-advancing input fields with focus management
- Real-time validation and auto-submission when complete
- Input restrictions (numeric only, single character)
- Backspace navigation between fields

**Message Input Validation** (`components/chat/message-input.tsx`):
- File upload validation (size limits, type checking)
- Form submission prevention for empty messages
- Image preview with validation feedback
- Toast notifications for validation errors

## 🎨 Design System

### Color Palette
- **Primary**: Modern purple (`oklch(0.55 0.15 264)`)
- **Background**: Clean whites and dark grays
- **Accent**: Subtle purple variations
- **Semantic**: Success, warning, and error states

### Typography
- **Primary Font**: Geist Sans (modern, readable)
- **Monospace**: Geist Mono (code and technical content)
- **Hierarchy**: Clear heading and body text distinction

### Layout Principles
- **Mobile-first**: Responsive design starting from mobile
- **Flexbox Priority**: Primary layout method for most components
- **Grid**: Used for complex 2D layouts (dashboard, message grid)
- **Spacing**: Consistent Tailwind spacing scale

## 🚀 Deployment

### Vercel (Recommended)

1. **Connect your repository** to Vercel
2. **Configure build settings**:
   - Build Command: `npm run build`
   - Output Directory: `.next`
3. **Deploy** automatically on push to main branch

### Other Platforms

The application can be deployed to any platform supporting Next.js:
- Netlify
- Railway
- DigitalOcean App Platform
- AWS Amplify

## 🧪 Testing

Run the development server and test the following flows:

1. **Authentication Flow**:
   - Select country and enter phone number
   - Receive and enter OTP (use any 6-digit code in development)
   - Verify successful login

2. **Chat Functionality**:
   - Create new chatrooms
   - Send text messages and images
   - Test infinite scroll by sending many messages
   - Verify AI responses and typing indicators

3. **Responsive Design**:
   - Test on mobile, tablet, and desktop viewports
   - Verify sidebar behavior and mobile navigation

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Next.js** - React framework for production
- **Tailwind CSS** - Utility-first CSS framework
- **Radix UI** - Unstyled, accessible UI primitives
- **Zustand** - Lightweight state management
- **React Hook Form** - Performant forms with easy validation
- **Zod** - TypeScript-first schema validation

---

Built with ❤️ using modern web technologies by Harleen Singh
