interface Props {
	name: string,
	size?: string,
  customClasses?: string,
  onClick?: () => void
}

export default function Icon({ name, size, customClasses, onClick }: Props) {
  if (!name) return null

  return (
    <span
      style={{ fontSize: size ? size : '20px' }}
      className={`material-icons select-none ${customClasses}`}
      onClick={onClick}
    >
      {name}
    </span>
  )
}