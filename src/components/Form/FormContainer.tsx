import ImageBackground from '../Common/Image/ImageBackground'

interface FormContainerProps {
  title: string
  description?: string
  children: React.ReactNode
}

export default function FormContainer({ title, description, children }: FormContainerProps) {
  return (
    <div className="flex min-h-screen">
      {/* Left Panel - Image Background */}
      <div className="relative hidden lg:flex lg:w-3/5 overflow-hidden">
        <ImageBackground 
          coverImg={'/auth/auth-bg.png'} 
          className="absolute inset-0 h-full w-full object-cover" 
        />
      </div>
      {/* Right Panel - Form Content */}
      <div className="flex w-full items-center justify-center p-6 lg:w-2/5 lg:p-12 bg-gradient-to-br from-background via-background to-background/95">
        <div className="w-full max-w-md">
          {/* Main content with staggered animation */}
          <div className="space-y-8 animate-in slide-in-from-right-5 duration-700">
            {/* Header section */}
            <div className="space-y-6 text-center">
              {/* Title with gradient text effect */}
              <div className="space-y-2">
                <h1 className="text-5xl lg:text-6xl font-bold tracking-tight bg-gradient-to-r from-foreground via-foreground to-foreground/80 bg-clip-text text-transparent leading-tight">
                  {title}
                </h1>
                <div className="w-12 h-1 bg-gradient-to-r from-primary to-primary/60 mx-auto rounded-full" />
              </div>
              
              {/* Description */}
              {description && (
                <p className="text-muted-foreground text-lg leading-relaxed max-w-sm mx-auto font-light">
                  {description}
                </p>
              )}
            </div>

            {/* Form content with subtle border and shadow */}
            <div className="space-y-6 p-8 rounded-2xl bg-card/50 backdrop-blur-sm border border-border/50 shadow-lg shadow-black/5">
              {children}
            </div>

        
          </div>
        </div>
      </div>

      {/* Mobile background for small screens */}
      <div className="absolute inset-0 lg:hidden -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-background to-background" />
        <ImageBackground 
          coverImg={'/auth/auth-bg.png'} 
          className="absolute inset-0 h-full w-full object-cover opacity-5" 
        />
      </div>
    </div>
  )
}