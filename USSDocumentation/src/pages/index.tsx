import type {ReactNode} from 'react';
import clsx from 'clsx';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import styles from './index.module.css';

function HomepageHeader() {
  const {siteConfig} = useDocusaurusContext();
  return (
    <header className={clsx('hero hero--primary', styles.heroBanner)}>
      <div className="container">
        <Heading as="h1" className="hero__title">
          {siteConfig.title}
        </Heading>
        <p className="hero__subtitle">
          Powerful USSD docs • Integration, Guides, API and Diagrams
        </p>
        <div className={styles.buttons} style={{gap: '0.75rem'}}>
          <Link className="button button--secondary button--lg" to="/docs/overview/overview">
            Get Started
          </Link>
          <Link className="button button--secondary button--lg" to="/docs/reference/api-reference">
            API Reference
          </Link>
        </div>
      </div>
    </header>
  );
}

export default function Home(): ReactNode {
  const {siteConfig} = useDocusaurusContext();
  return (
    <Layout title={siteConfig.title} description="USSDocumentation">
      <HomepageHeader />
      <main />
    </Layout>
  );
}
