import {
  Button,
  SvgChevronDownIcon,
  SvgChevronUpIcon,
} from '@bcgov/design-system-react-components'
import { useId, useState, type ReactNode } from 'react'
import './ServiceCard.css'

type ServiceCardProps = {
  title: string
  description: ReactNode
  children: ReactNode
}

export function ServiceCard({
  title,
  description,
  children,
}: ServiceCardProps) {
  const [isExpanded, setIsExpanded] = useState(true)
  const headingId = useId()
  const contentId = useId()

  return (
    <section className="service-card" aria-labelledby={headingId}>
      <div className="service-card__header">
        <div>
          <h2 id={headingId} className="service-card__title">
            {title}
          </h2>
          <div className="service-card__description">{description}</div>
        </div>
        <Button
          variant="tertiary"
          isIconButton
          aria-labelledby={headingId}
          aria-expanded={isExpanded}
          aria-controls={contentId}
          onPress={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? (
            <SvgChevronUpIcon size="small" aria-hidden />
          ) : (
            <SvgChevronDownIcon size="small" aria-hidden />
          )}
        </Button>
      </div>
      <div id={contentId} hidden={!isExpanded}>
        {children}
      </div>
    </section>
  )
}
